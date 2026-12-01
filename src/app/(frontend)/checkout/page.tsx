'use client'

import { useState } from 'react'
import { useCart } from '../CartProvider'
import { useRouter } from 'next/navigation'

type RazorpayPaymentResponse = {
  razorpay_order_id: string
  razorpay_payment_id: string
  razorpay_signature: string
}

type RazorpayPaymentFailure = {
  error?: {
    description?: string
  }
}

type RazorpayCheckoutOptions = {
  key: string
  amount: number
  currency: string
  name: string
  description: string
  order_id: string
  prefill: {
    name: string
    email: string
  }
  theme: {
    color: string
  }
  handler: (response: RazorpayPaymentResponse) => Promise<void>
}

type RazorpayCheckoutInstance = {
  on: (event: 'payment.failed', handler: (response: RazorpayPaymentFailure) => void) => void
  open: () => void
}

declare global {
  interface Window {
    Razorpay: new (options: RazorpayCheckoutOptions) => RazorpayCheckoutInstance
  }
}

export default function CheckoutPage() {
  const { cart, clearCart } = useCart()
  const router = useRouter()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [address, setAddress] = useState('')
  const [loading, setLoading] = useState(false)
  const [couponCode, setCouponCode] = useState('')
  const [discount, setDiscount] = useState(0)
  const [couponMessage, setCouponMessage] = useState('')
  const [couponApplied, setCouponApplied] = useState(false)

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const finalTotal = Math.max(0, subtotal - discount)
  const shippingCharge = cart.length === 0 || finalTotal >= 999 ? 0 : 80
  const grandTotal = finalTotal + shippingCharge

  const applyCoupon = async () => {
    try {
      const response = await fetch('/api/validate-coupon', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code: couponCode,
          subtotal,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setDiscount(0)
        setCouponApplied(false)
        setCouponMessage(data.message || 'Unable to apply coupon')
        return
      }

      setDiscount(data.discount)
      setCouponApplied(true)
      setCouponMessage('Coupon applied successfully!')
    } catch {
      setDiscount(0)
      setCouponApplied(false)
      setCouponMessage('Something went wrong')
    }
  }

  async function handlePayment() {
    if (!name || !email || !address) {
      alert('Please fill all checkout details')
      return
    }

    if (cart.length === 0) {
      alert('Your cart is empty')
      return
    }

    setLoading(true)

    try {
      const script = document.createElement('script')
      script.src = 'https://checkout.razorpay.com/v1/checkout.js'
      script.async = true

      const loaded = await new Promise<boolean>((resolve) => {
        script.onload = () => resolve(true)
        script.onerror = () => resolve(false)
        document.body.appendChild(script)
      })

      if (!loaded || !window.Razorpay) {
        alert('Unable to load Razorpay')
        return
      }

      const orderResponse = await fetch('/api/create-payment-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          items: cart.map((item) => ({
            id: item.id,
            quantity: item.quantity,
          })),
          couponCode: couponApplied ? couponCode : undefined,
        }),
      })

      const orderData = await orderResponse.json()

      if (!orderResponse.ok) {
        alert(orderData.message || 'Unable to create payment')
        return
      }

      const options = {
        key: orderData.key,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'Nova Market',
        description: 'Order Payment',
        order_id: orderData.orderId,
        prefill: {
          name,
          email,
        },
        theme: {
          color: '#145a50',
        },
        handler: async function (response: RazorpayPaymentResponse) {
          try {
            const verifyResponse = await fetch('/api/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                ...response,
                customerName: name,
                email,
                address,
                items: cart.map((item) => ({
                  id: item.id,
                  quantity: item.quantity,
                })),
                couponCode: couponApplied ? couponCode : undefined,
              }),
            })

            const verifyData = await verifyResponse.json()

            if (!verifyResponse.ok) {
              alert(verifyData.message || 'Payment verification failed')
              return
            }

            clearCart()
            router.push(`/order-success?id=${verifyData.orderId}`)
          } catch (error) {
            console.error(error)
            alert('Payment verification failed')
          }
        },
      }

      const razorpay = new window.Razorpay(options)

      razorpay.on('payment.failed', function (response: RazorpayPaymentFailure) {
        alert(response.error?.description || 'Payment failed. Please try again.')
      })

      razorpay.open()
    } catch (error) {
      console.error(error)
      alert('Something went wrong during payment')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-[65vh] bg-[#f6f7f5] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">
          Almost yours
        </p>
        <h1 className="mb-7 mt-2 text-3xl font-semibold tracking-tight text-slate-950">Checkout</h1>

        <form
          onSubmit={(event) => {
            event.preventDefault()
            void handlePayment()
          }}
          className="grid items-start gap-6 lg:grid-cols-[1.15fr_0.85fr]"
        >
          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
            <h2 className="mb-1 text-xl font-semibold text-slate-950">Delivery details</h2>
            <p className="mb-6 text-sm text-slate-500">Where should we send your order?</p>
            <div className="space-y-4">
              <input
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white"
                placeholder="Full Name"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />

              <input
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white"
                type="email"
                placeholder="Email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <textarea
                className="w-full min-h-28 rounded-xl border border-slate-200 bg-slate-50 p-3 text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white"
                placeholder="Delivery Address"
                autoComplete="street-address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
              />
            </div>

            <div className="mt-6 rounded-2xl bg-emerald-50 p-4">
              <h3 className="text-base font-semibold text-slate-900">Delivery perk</h3>
              <p className="mt-1 text-sm text-slate-600">
                Free delivery on orders of ₹999 or more.
              </p>
            </div>
          </section>

          <aside className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
            <h2 className="text-xl font-semibold text-slate-950">Order summary</h2>
            {cart.length === 0 ? (
              <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
                Your cart is empty. Add something from the shop before paying.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-slate-100">
                {cart.map((item) => (
                  <div key={item.id} className="flex justify-between gap-4 py-3 text-sm">
                    <span className="text-slate-600">
                      {item.name} <span className="text-slate-400">× {item.quantity}</span>
                    </span>
                    <span className="shrink-0 font-semibold text-slate-900">
                      ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-6 space-y-3 border-t border-slate-100 pt-5">
              <h3 className="text-base font-semibold text-slate-900">Have a coupon?</h3>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter coupon code"
                  value={couponCode}
                  onChange={(event) => {
                    setCouponCode(event.target.value.toUpperCase())
                    setCouponApplied(false)
                    setDiscount(0)
                    setCouponMessage('')
                  }}
                  className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 p-3 text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white"
                />
                <button
                  type="button"
                  onClick={applyCoupon}
                  disabled={!couponCode || couponApplied}
                  className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {couponApplied ? 'Applied' : 'Apply'}
                </button>
              </div>
              {couponMessage && (
                <p
                  role="status"
                  className={`text-sm ${couponApplied ? 'text-emerald-700' : 'text-rose-700'}`}
                >
                  {couponMessage}
                </p>
              )}
            </div>

            <div className="mt-5 space-y-3 border-t border-slate-100 pt-5 text-sm">
              <p className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>₹{subtotal.toLocaleString('en-IN')}</span>
              </p>
              <p className="flex justify-between text-slate-600">
                <span>Discount</span>
                <span className="text-emerald-700">−₹{discount.toLocaleString('en-IN')}</span>
              </p>
              <p className="flex justify-between text-slate-600">
                <span>Shipping</span>
                <span>{shippingCharge === 0 ? 'Free' : `₹${shippingCharge}`}</span>
              </p>
              <p className="flex justify-between border-t border-slate-100 pt-4 text-lg font-bold text-slate-950">
                <span>Total</span>
                <span>₹{grandTotal.toLocaleString('en-IN')}</span>
              </p>
            </div>

            <button
              type="button"
              onClick={handlePayment}
              disabled={loading || cart.length === 0}
              className="mt-6 w-full rounded-full bg-[#145a50] px-6 py-3.5 font-semibold text-white transition hover:bg-[#0c3934] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? 'Preparing secure payment...' : 'Continue to secure payment'}
            </button>
            <p className="mt-3 text-center text-xs text-slate-500">
              Secure payment powered by Razorpay
            </p>
          </aside>
        </form>
      </div>
    </main>
  )
}
