import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig, type Payload } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'
import nodemailer from 'nodemailer'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import { Reviews } from './collections/Reviews'
import { Wishlists } from './collections/Wishlists'
import Razorpay from 'razorpay'
import crypto from 'crypto'
import { Coupons } from './collections/Coupons'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Products } from './collections/Products'
import { SiteSettings } from './globals/SiteSettings'
import { Categories } from './collections/Categories'
import { Orders } from './collections/Orders'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)
const blobToken = process.env.BLOB_READ_WRITE_TOKEN

if (process.env.VERCEL === '1' && !blobToken) {
  throw new Error('BLOB_READ_WRITE_TOKEN is required for Vercel deployments.')
}

async function calculateCouponDiscount(payload: Payload, rawCode: unknown, subtotal: number) {
  const code = String(rawCode || '')
    .trim()
    .toUpperCase()

  if (!code) {
    return { code: null, discount: 0 }
  }

  const result = await payload.find({
    collection: 'coupons',
    where: {
      code: { equals: code },
      isActive: { equals: true },
    },
    limit: 1,
    overrideAccess: true,
  })

  const coupon = result.docs[0]

  if (!coupon) {
    return { code, discount: 0, error: 'Invalid coupon code' }
  }

  if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
    return { code, discount: 0, error: 'Coupon has expired' }
  }

  if (subtotal < Number(coupon.minimumOrder || 0)) {
    return {
      code,
      discount: 0,
      error: `Minimum order amount is ₹${coupon.minimumOrder}`,
    }
  }

  const rawDiscount =
    coupon.discountType === 'percentage'
      ? (subtotal * Number(coupon.discountValue)) / 100
      : Number(coupon.discountValue)
  const discount = Math.round(Math.min(rawDiscount, subtotal) * 100) / 100

  return { code: coupon.code, discount }
}

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [Users, Media, Products, Categories, Orders, Reviews, Wishlists, Coupons],
  globals: [SiteSettings],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || '',
    },
  }),
  sharp,
  plugins: [
    vercelBlobStorage({
      collections: { media: true },
      clientUploads: true,
      token: blobToken,
      enabled: Boolean(blobToken),
    }),
  ],

  endpoints: [
    {
      path: '/create-order',
      method: 'post',
      handler: async (req) => {
        try {
          if (typeof req.json !== 'function') {
            return Response.json({ message: 'Request body is unavailable' }, { status: 400 })
          }

          const body = await req.json()

          const { customerName, email, address, items } = body

          if (!customerName || !email || !address || !Array.isArray(items) || items.length === 0) {
            return Response.json({ message: 'Invalid order details' }, { status: 400 })
          }
          const user = req.user

          if (!user) {
            return Response.json(
              { message: 'Please login before placing an order' },
              { status: 401 },
            )
          }

          const orderItems = []
          let total = 0

          // Combine duplicate products in the cart
          const quantityMap = new Map<string, number>()

          for (const item of items) {
            const quantity = Number(item.quantity)

            if (!item.id || !Number.isInteger(quantity) || quantity < 1) {
              return Response.json({ message: 'Invalid product or quantity' }, { status: 400 })
            }

            const key = String(item.id)

            quantityMap.set(key, (quantityMap.get(key) || 0) + quantity)
          }

          // Validate stock for every product
          for (const [productId, quantity] of quantityMap) {
            const product = await req.payload.findByID({
              collection: 'products',
              id: productId,
            })

            if (!product.inStock || Number(product.stockQuantity) < quantity) {
              return Response.json(
                {
                  message: `${product.name} has only ${product.stockQuantity || 0} items available`,
                },
                { status: 400 },
              )
            }

            orderItems.push({
              product: product.id,
              quantity,
              unitPrice: product.price,
            })

            total += product.price * quantity
          }

          const order = await req.payload.create({
            collection: 'orders',
            overrideAccess: true,
            data: {
              customer: user.id,
              customerName,
              email,
              address,
              items: orderItems,
              total,
              status: 'pending',
            },
          })

          // Reduce product stock after order creation
          for (const item of orderItems) {
            const product = await req.payload.findByID({
              collection: 'products',
              id: item.product,
              overrideAccess: true,
            })

            const newStock = Number(product.stockQuantity) - item.quantity

            await req.payload.update({
              collection: 'products',
              id: product.id,
              overrideAccess: true,
              data: {
                stockQuantity: newStock,
                inStock: newStock > 0,
              },
            })
          }

          return Response.json({
            message: 'Order created successfully',
            orderId: order.id,
          })
        } catch {
          return Response.json({ message: 'Unable to create order' }, { status: 500 })
        }
      },
    },
    {
      path: '/wishlist',
      method: 'post',
      handler: async (req) => {
        if (!req.user) {
          return Response.json({ message: 'Please login first' }, { status: 401 })
        }

        if (typeof req.json !== 'function') {
          return Response.json({ message: 'Request body is unavailable' }, { status: 400 })
        }

        const body = await req.json()
        const productId = body.productId

        if (!productId) {
          return Response.json({ message: 'Product ID is required' }, { status: 400 })
        }

        const existing = await req.payload.find({
          collection: 'wishlists',
          where: {
            customer: { equals: req.user.id },
          },
          limit: 1,
          overrideAccess: true,
        })

        const wishlist = existing.docs[0]

        if (wishlist) {
          const ids = wishlist.products.map((item: any) =>
            typeof item === 'object' ? item.id : item,
          )

          if (!ids.some((id: any) => String(id) === String(productId))) {
            ids.push(productId)

            await req.payload.update({
              collection: 'wishlists',
              id: wishlist.id,
              data: { products: ids },
              overrideAccess: true,
            })
          }
        } else {
          await req.payload.create({
            collection: 'wishlists',
            data: {
              customer: req.user.id,
              products: [productId],
            },
            overrideAccess: true,
          })
        }

        return Response.json({ message: 'Added to wishlist' })
      },
    },
    {
      path: '/wishlist/:productId',
      method: 'delete',
      handler: async (req) => {
        if (!req.user) {
          return Response.json({ message: 'Please login first' }, { status: 401 })
        }

        const productId = req.routeParams?.productId

        const result = await req.payload.find({
          collection: 'wishlists',
          where: {
            customer: { equals: req.user.id },
          },
          limit: 1,
          overrideAccess: true,
        })

        const wishlist = result.docs[0]

        if (!wishlist) {
          return Response.json({ message: 'Wishlist not found' }, { status: 404 })
        }

        const updatedProducts = wishlist.products
          .map((item: any) => (typeof item === 'object' ? item.id : item))
          .filter((id: any) => String(id) !== String(productId))

        if (updatedProducts.length === wishlist.products.length) {
          return Response.json({ message: 'Product not found in wishlist' }, { status: 404 })
        }

        if (updatedProducts.length === 0) {
          await req.payload.delete({
            collection: 'wishlists',
            id: wishlist.id,
            overrideAccess: true,
          })
        } else {
          await req.payload.update({
            collection: 'wishlists',
            id: wishlist.id,
            data: { products: updatedProducts },
            overrideAccess: true,
          })
        }

        return Response.json({
          message: 'Product removed from wishlist',
        })
      },
    },
    {
      path: '/create-payment-order',
      method: 'post',
      handler: async (req) => {
        try {
          if (!req.user) {
            return Response.json({ message: 'Please login first' }, { status: 401 })
          }

          if (typeof req.json !== 'function') {
            return Response.json({ message: 'Request body is unavailable' }, { status: 400 })
          }

          const body = await req.json()
          const { items, couponCode } = body

          if (!Array.isArray(items) || items.length === 0) {
            return Response.json({ message: 'Cart is empty' }, { status: 400 })
          }

          const quantityMap = new Map<string, number>()

          for (const item of items) {
            const quantity = Number(item.quantity)

            if (!item.id || !Number.isInteger(quantity) || quantity < 1) {
              return Response.json({ message: 'Invalid product or quantity' }, { status: 400 })
            }

            const id = String(item.id)
            quantityMap.set(id, (quantityMap.get(id) || 0) + quantity)
          }

          let total = 0

          for (const [productId, quantity] of quantityMap) {
            const product = await req.payload.findByID({
              collection: 'products',
              id: productId,
            })

            if (!product.inStock || Number(product.stockQuantity) < quantity) {
              return Response.json(
                { message: `${product.name} has insufficient stock` },
                { status: 400 },
              )
            }

            total += Number(product.price) * quantity
          }

          const coupon = await calculateCouponDiscount(req.payload, couponCode, total)

          if (coupon.error) {
            return Response.json({ message: coupon.error }, { status: 400 })
          }

          const finalTotal = total - coupon.discount
          const shippingCharge = finalTotal >= 999 ? 0 : 80
          const grandTotal = finalTotal + shippingCharge

          if (!Number.isSafeInteger(Math.round(grandTotal * 100)) || grandTotal <= 0) {
            return Response.json({ message: 'Invalid payment amount' }, { status: 400 })
          }

          const razorpay = new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID!,
            key_secret: process.env.RAZORPAY_KEY_SECRET!,
          })

          const paymentOrder = await razorpay.orders.create({
            amount: Math.round(grandTotal * 100),
            currency: 'INR',
            receipt: `receipt_${Date.now()}`,
          })

          return Response.json({
            orderId: paymentOrder.id,
            amount: paymentOrder.amount,
            currency: paymentOrder.currency,
            key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
          })
        } catch (error) {
          console.error('Payment order error:', error)

          return Response.json({ message: 'Unable to create payment order' }, { status: 500 })
        }
      },
    },
    {
      path: '/verify-payment',
      method: 'post',
      handler: async (req) => {
        try {
          if (!req.user) {
            return Response.json({ message: 'Please login first' }, { status: 401 })
          }

          if (typeof req.json !== 'function') {
            return Response.json({ message: 'Request body is unavailable' }, { status: 400 })
          }

          const body = await req.json()

          const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
            customerName,
            email,
            address,
            items,
            couponCode,
          } = body

          if (
            !razorpay_order_id ||
            !razorpay_payment_id ||
            !razorpay_signature ||
            !customerName ||
            !email ||
            !address ||
            !Array.isArray(items) ||
            items.length === 0
          ) {
            return Response.json({ message: 'Missing payment or order details' }, { status: 400 })
          }

          // Verify payment signature
          const expectedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
            .update(`${razorpay_order_id}|${razorpay_payment_id}`)
            .digest('hex')

          const expectedBuffer = Buffer.from(expectedSignature)
          const receivedBuffer = Buffer.from(razorpay_signature)

          if (
            expectedBuffer.length !== receivedBuffer.length ||
            !crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
          ) {
            return Response.json({ message: 'Invalid payment signature' }, { status: 400 })
          }

          const razorpay = new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID!,
            key_secret: process.env.RAZORPAY_KEY_SECRET!,
          })

          // Confirm payment with Razorpay
          const payment = await razorpay.payments.fetch(razorpay_payment_id)

          const paymentOrder = await razorpay.orders.fetch(razorpay_order_id)

          if (payment.order_id !== razorpay_order_id || payment.status !== 'captured') {
            return Response.json(
              { message: 'Payment is not successfully captured' },
              { status: 400 },
            )
          }

          // Prevent duplicate orders
          const existingOrder = await req.payload.find({
            collection: 'orders',
            where: {
              razorpayPaymentId: {
                equals: razorpay_payment_id,
              },
            },
            limit: 1,
            overrideAccess: true,
          })

          if (existingOrder.docs.length > 0) {
            return Response.json({
              message: 'Order already created',
              orderId: existingOrder.docs[0].id,
            })
          }

          // Combine duplicate cart products
          const quantityMap = new Map<string, number>()

          for (const item of items) {
            const quantity = Number(item.quantity)

            if (!item.id || !Number.isInteger(quantity) || quantity < 1) {
              return Response.json({ message: 'Invalid product or quantity' }, { status: 400 })
            }

            const id = String(item.id)

            quantityMap.set(id, (quantityMap.get(id) || 0) + quantity)
          }

          const orderItems = []
          let total = 0

          // Recheck stock and calculate price from database
          for (const [productId, quantity] of quantityMap) {
            const product = await req.payload.findByID({
              collection: 'products',
              id: productId,
              overrideAccess: true,
            })

            if (!product.inStock || Number(product.stockQuantity) < quantity) {
              return Response.json(
                { message: `${product.name} has insufficient stock` },
                { status: 400 },
              )
            }

            orderItems.push({
              product: product.id,
              quantity,
              unitPrice: product.price,
            })

            total += Number(product.price) * quantity
          }

          const coupon = await calculateCouponDiscount(req.payload, couponCode, total)

          if (coupon.error) {
            return Response.json({ message: coupon.error }, { status: 400 })
          }

          const finalTotal = total - coupon.discount
          const shippingCharge = finalTotal >= 999 ? 0 : 80
          const grandTotal = finalTotal + shippingCharge
          const expectedAmount = Math.round(grandTotal * 100)

          if (
            Number(payment.amount) !== expectedAmount ||
            Number(paymentOrder.amount) !== expectedAmount ||
            paymentOrder.currency !== 'INR'
          ) {
            return Response.json(
              { message: 'Payment amount does not match order total' },
              { status: 400 },
            )
          }

          // Create order after successful payment verification
          const order = await req.payload.create({
            collection: 'orders',
            overrideAccess: true,
            data: {
              customer: req.user.id,
              customerName,
              email,
              address,
              items: orderItems,
              total: grandTotal,
              couponCode: coupon.code,
              discount: coupon.discount,
              shippingCharge,
              status: 'pending',
              razorpayPaymentId: razorpay_payment_id,
            },
          })

          // Reduce stock
          for (const item of orderItems) {
            const product = await req.payload.findByID({
              collection: 'products',
              id: item.product,
              overrideAccess: true,
            })

            const newStock = Number(product.stockQuantity) - item.quantity

            await req.payload.update({
              collection: 'products',
              id: product.id,
              overrideAccess: true,
              data: {
                stockQuantity: newStock,
                inStock: newStock > 0,
              },
            })
          }

          return Response.json({
            message: 'Payment verified and order created',
            orderId: order.id,
          })
        } catch (error) {
          console.error('Payment verification error:', error)

          return Response.json({ message: 'Unable to verify payment' }, { status: 500 })
        }
      },
    },
    {
      path: '/validate-coupon',
      method: 'post',
      handler: async (req) => {
        try {
          if (!req.user) {
            return Response.json({ message: 'Please login first' }, { status: 401 })
          }

          if (typeof req.json !== 'function') {
            return Response.json({ message: 'Request body is unavailable' }, { status: 400 })
          }

          const body = await req.json()
          const code = String(body.code || '')
            .trim()
            .toUpperCase()
          const subtotal = Number(body.subtotal)

          if (!code || !Number.isFinite(subtotal) || subtotal <= 0) {
            return Response.json({ message: 'Invalid coupon details' }, { status: 400 })
          }

          const coupon = await calculateCouponDiscount(req.payload, code, subtotal)

          if (coupon.error) {
            return Response.json({ message: coupon.error }, { status: 400 })
          }

          return Response.json({
            message: 'Coupon applied successfully',
            code: coupon.code,
            discount: coupon.discount,
            finalTotal: subtotal - coupon.discount,
          })
        } catch {
          return Response.json({ message: 'Unable to validate coupon' }, { status: 500 })
        }
      },
    },
  ],
  email: ({ payload: _payload }) => ({
    name: 'nodemailer',
    defaultFromAddress: process.env.SMTP_USER || '',
    defaultFromName: 'My Online Shop',
    sendEmail: async (message) => {
      const transport = nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 465,
        secure: true,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      })

      return transport.sendMail({
        ...message,
        from: message.from ?? process.env.SMTP_USER,
      })
    },
  }),
})
