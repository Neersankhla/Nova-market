import { getPayload } from 'payload'
import config from '@/payload.config'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'

const statusStyles: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-800 ring-amber-200',
  processing: 'bg-sky-100 text-sky-800 ring-sky-200',
  shipped: 'bg-violet-100 text-violet-800 ring-violet-200',
  delivered: 'bg-emerald-100 text-emerald-800 ring-emerald-200',
  completed: 'bg-emerald-100 text-emerald-800 ring-emerald-200',
  cancelled: 'bg-rose-100 text-rose-800 ring-rose-200',
}

function OrderTimeline({ status }: { status: string }) {
  const steps = [
    { label: 'Order Placed', value: 'pending' },
    { label: 'Processing', value: 'processing' },
    { label: 'Shipped', value: 'shipped' },
    { label: 'Delivered', value: 'delivered' },
  ]

  const currentStep =
    status === 'completed' ? steps.length - 1 : steps.findIndex((step) => step.value === status)

  return (
    <div className="my-4 space-y-3">
      {steps.map((step, index) => (
        <div key={step.value} className="flex items-center gap-3">
          <div
            className={`h-4 w-4 rounded-full ${
              index <= currentStep ? 'bg-emerald-500' : 'bg-slate-200'
            }`}
          />
          <span
            className={index <= currentStep ? 'font-semibold text-emerald-700' : 'text-slate-500'}
          >
            {step.label}
          </span>
        </div>
      ))}
    </div>
  )
}

export default async function MyOrdersPage() {
  const cookieStore = await cookies()

  const payload = await getPayload({ config })

  const headers = new Headers()
  headers.set('Cookie', cookieStore.toString())

  const { user } = await payload.auth({ headers })

  if (!user) {
    redirect('/login')
  }

  const orders = await payload.find({
    collection: 'orders',
    where: {
      customer: {
        equals: user.id,
      },
    },
    sort: '-createdAt',
    depth: 1,
    overrideAccess: true,
  })

  return (
    <main className="min-h-[65vh] bg-[#f6f7f5] px-4 py-10 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="!m-0 mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">
              Your account
            </p>
            <h1 className="!m-0 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              My Orders
            </h1>
          </div>
          <Link
            href="/shop"
            className="inline-flex w-fit items-center justify-center rounded-full bg-[#145a50] px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-[#0c3934]"
          >
            Continue shopping
          </Link>
        </div>

        {orders.docs.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center shadow-sm">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-lime-100 text-2xl">
              🛍
            </div>
            <h2 className="!m-0 text-xl font-bold text-slate-950">No orders yet</h2>
            <p className="!mx-auto !mt-2 !mb-0 max-w-md text-slate-500">
              When you place an order, you can follow its progress and review the details here.
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-5 py-3 font-semibold text-emerald-800 transition hover:bg-emerald-100"
            >
              Browse products
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {orders.docs.map((order) => {
              const status = order.status ?? 'pending'
              const itemCount = order.items?.reduce((count, item) => count + item.quantity, 0) ?? 0
              const createdAt = new Intl.DateTimeFormat('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              }).format(new Date(order.createdAt))

              return (
                <article
                  key={order.id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                >
                  <header className="flex flex-col gap-3 border-b border-slate-100 bg-slate-50/80 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                    <div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <h2 className="!m-0 text-lg font-bold text-slate-950">Order #{order.id}</h2>
                        <span className="text-sm text-slate-500">{createdAt}</span>
                      </div>
                      <p className="!m-0 mt-1 text-sm text-slate-500">
                        {itemCount} {itemCount === 1 ? 'item' : 'items'}
                      </p>
                    </div>
                    <span
                      className={`w-fit rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ring-1 ring-inset ${statusStyles[status]}`}
                    >
                      {status}
                    </span>
                  </header>

                  <div className="grid md:grid-cols-[1fr_260px]">
                    <div className="divide-y divide-slate-100 px-5 sm:px-6">
                      {order.items?.map((item, index) => {
                        const product = typeof item.product === 'object' ? item.product : null
                        const productName = product?.name ?? 'Product'
                        const image =
                          product?.image && typeof product.image === 'object'
                            ? product.image.url
                            : null

                        return (
                          <div key={item.id ?? index} className="flex items-center gap-4 py-4">
                            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                              {image ? (
                                <Image
                                  src={image}
                                  alt={productName}
                                  fill
                                  unoptimized
                                  className="object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-xl">
                                  📦
                                </div>
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate !m-0 font-semibold text-slate-900">
                                {productName}
                              </p>
                              <p className="!m-0 mt-1 text-sm text-slate-500">
                                ₹{item.unitPrice.toLocaleString('en-IN')} × {item.quantity}
                              </p>
                            </div>
                            <p className="!m-0 shrink-0 font-bold text-slate-950">
                              ₹{(item.unitPrice * item.quantity).toLocaleString('en-IN')}
                            </p>
                          </div>
                        )
                      })}
                    </div>

                    <aside className="border-t border-slate-100 bg-slate-50 px-5 py-5 md:border-l md:border-t-0 sm:px-6">
                      <p className="!m-0 text-xs font-bold uppercase tracking-[0.16em] text-slate-500">
                        Order total
                      </p>
                      <p className="!m-0 mt-2 text-2xl font-bold text-emerald-800">
                        ₹{order.total.toLocaleString('en-IN')}
                      </p>
                      {order.address && (
                        <div className="mt-5">
                          <p className="!m-0 text-xs font-bold uppercase tracking-[0.16em] text-slate-500">
                            Delivery address
                          </p>
                          <p className="!m-0 mt-2 text-sm leading-6 text-slate-700">
                            {order.address}
                          </p>
                        </div>
                      )}
                      <div className="mt-5">
                        <h3 className="!m-0 text-xs font-bold uppercase tracking-[0.16em] text-slate-500">
                          Order Tracking
                        </h3>
                        <p className="!m-0 mt-2 text-sm text-slate-700">Status: {status}</p>
                        <OrderTimeline status={status} />
                        {order.trackingNumber && (
                          <p className="!m-0 mt-2 text-sm text-slate-700">
                            Courier Tracking Number: {order.trackingNumber}
                          </p>
                        )}
                      </div>
                    </aside>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>
    </main>
  )
}
