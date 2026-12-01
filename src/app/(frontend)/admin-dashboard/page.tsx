import { getPayload } from 'payload'
import config from '@/payload.config'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import SalesChart from './SalesChart'

export default async function AdminDashboard() {
  const payload = await getPayload({ config })
  const headersList = await headers()

  const { user } = await payload.auth({
    headers: headersList,
  })

  if (!user || user.role !== 'admin') {
    redirect('/login')
  }

  const orders = await payload.find({
    collection: 'orders',
    limit: 1000,
    overrideAccess: true,
  })

  const products = await payload.find({
    collection: 'products',
    limit: 1000,
    overrideAccess: true,
  })

  const customers = await payload.find({
    collection: 'users',
    limit: 1000,
    overrideAccess: true,
  })

  const totalSales = orders.docs
    .filter((order) => order.status !== 'cancelled')
    .reduce((sum, order) => sum + (order.total || 0), 0)

  const salesMap = new Map<string, number>()

  orders.docs
    .filter((order) => order.status !== 'cancelled')
    .forEach((order) => {
      const date = new Date(order.createdAt).toLocaleDateString('en-IN')

      salesMap.set(date, (salesMap.get(date) || 0) + (order.total || 0))
    })

  const salesData = Array.from(salesMap, ([date, sales]) => ({ date, sales })).reverse()

  const totalOrders = orders.totalDocs

  const totalProducts = products.totalDocs
  const totalCustomers = customers.totalDocs

  return (
    <main className="min-h-[65vh] bg-[#f6f7f5] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">
          Store overview
        </p>
        <h1 className="mb-7 mt-2 text-3xl font-semibold tracking-tight text-slate-950">
          Admin dashboard
        </h1>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-medium text-slate-500">Total sales</h2>
            <p className="mt-2 text-2xl font-bold text-emerald-800">
              ₹{totalSales.toLocaleString('en-IN')}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-medium text-slate-500">Total orders</h2>
            <p className="mt-2 text-2xl font-bold text-slate-950">
              {totalOrders.toLocaleString('en-IN')}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-medium text-slate-500">Total products</h2>
            <p className="mt-2 text-2xl font-bold text-slate-950">
              {totalProducts.toLocaleString('en-IN')}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-medium text-slate-500">Total customers</h2>
            <p className="mt-2 text-2xl font-bold text-slate-950">
              {totalCustomers.toLocaleString('en-IN')}
            </p>
          </div>
        </div>

        <SalesChart data={salesData} />

        <h2 className="mb-4 mt-10 text-xl font-semibold text-slate-950">Recent orders</h2>

        <div className="space-y-3">
          {orders.docs.slice(0, 10).map((order) => (
            <div
              key={order.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <p className="font-semibold text-slate-900">{order.customerName}</p>

              <p className="font-semibold text-slate-900">₹{order.total.toLocaleString('en-IN')}</p>

              <p className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold capitalize text-emerald-800">
                {order.status ?? 'pending'}
              </p>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}
