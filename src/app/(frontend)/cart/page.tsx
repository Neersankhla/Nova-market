'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useCart } from '../CartProvider'

export default function CartPage() {
  const { cart, isHydrated, updateQuantity, removeFromCart } = useCart()

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)

  return (
    <main className="min-h-[65vh] bg-[#f6f7f5] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">Your picks</p>
        <h1 className="mb-8 mt-2 text-3xl font-semibold tracking-tight text-slate-950">
          Your shopping bag
        </h1>

        {!isHydrated ? (
          <div
            className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-slate-500"
            aria-live="polite"
          >
            Loading your cart...
          </div>
        ) : cart.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-white px-6 py-14 text-center shadow-sm">
            <span className="text-5xl" aria-hidden="true">
              ⌑
            </span>
            <h2 className="mt-4 text-xl font-semibold text-slate-900">
              Your bag is taking a breather
            </h2>
            <p className="mb-5 mt-2 text-slate-500">Find something useful to bring home.</p>
            <Link
              href="/shop"
              className="inline-flex rounded-full bg-[#145a50] px-6 py-3 font-semibold text-white hover:bg-[#0c3934]"
            >
              Explore the shop
            </Link>
          </div>
        ) : (
          <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-7">
            {cart.map((item) => {
              const productName = item.name || 'Product'

              return (
                <div
                  key={item.id}
                  className="flex flex-col items-start justify-between gap-4 border-b border-slate-100 py-5 sm:flex-row sm:items-center sm:gap-5"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    {item.imageUrl ? (
                      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                        <Image
                          src={item.imageUrl}
                          alt={productName}
                          fill
                          unoptimized
                          className="object-contain p-2"
                        />
                      </div>
                    ) : null}
                    <div className="min-w-0">
                      <h2 className="font-semibold text-slate-900">{productName}</h2>
                      {item.description ? (
                        <p className="mt-1 text-sm text-slate-500">{item.description}</p>
                      ) : null}
                      <p className="mt-1 text-gray-500">
                        ₹{item.price.toLocaleString('en-IN')}{' '}
                        <span className="text-slate-400">×</span> {item.quantity}
                      </p>
                      <div className="mt-3 flex items-center gap-2">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${productName}`}
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                          className="rounded bg-gray-200 px-3 py-1 font-semibold text-gray-900 hover:bg-gray-300 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          −
                        </button>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${productName}`}
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="rounded bg-gray-200 px-3 py-1 font-semibold text-gray-900 hover:bg-gray-300"
                        >
                          +
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          className="ml-2 rounded px-2 py-1 text-sm font-medium text-red-600 hover:bg-red-50 hover:text-red-700"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>

                  <p className="shrink-0 font-bold text-slate-900">
                    ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                  </p>
                </div>
              )
            })}

            <div className="mt-6 flex items-center justify-between gap-4">
              <div>
                <p className="font-semibold text-slate-900">Subtotal</p>
                <p className="mt-1 text-xs text-slate-500">
                  Shipping and discounts are calculated at checkout.
                </p>
              </div>
              <span className="text-xl font-bold text-slate-950">
                ₹{total.toLocaleString('en-IN')}
              </span>
            </div>
            <Link
              href="/checkout"
              className="mt-6 block rounded-full bg-[#145a50] px-6 py-3.5 text-center font-semibold text-white transition hover:bg-[#0c3934]"
            >
              Continue to checkout <span aria-hidden="true">→</span>
            </Link>
            <Link
              href="/shop"
              className="mt-4 block text-center text-sm font-semibold text-emerald-800 hover:text-emerald-600"
            >
              Continue shopping
            </Link>
          </div>
        )}
      </div>
    </main>
  )
}
