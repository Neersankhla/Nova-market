import { getPayload } from 'payload'
import config from '@/payload.config'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function AccountPage() {
  const cookieStore = await cookies()
  const payload = await getPayload({ config })

  const { user } = await payload.auth({
    headers: new Headers({
      Cookie: cookieStore.toString(),
    }),
  })

  if (!user) redirect('/login')

  return (
    <main className="min-h-[65vh] bg-[#f6f7f5] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">Your space</p>
        <h1 className="mb-8 mt-2 text-3xl font-semibold tracking-tight text-slate-950">
          My account
        </h1>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="mb-2 text-xl font-semibold text-slate-900">Welcome back</h2>
          <p className="mb-4 break-all text-sm text-emerald-800">{user.email}</p>

          <p className="mb-6 text-slate-600">
            Manage your orders and keep discovering useful things.
          </p>

          <div className="grid gap-4 sm:grid-cols-2">
            <Link
              href="/my-orders"
              className="rounded-2xl bg-[#145a50] p-5 text-white transition hover:bg-[#0c3934]"
            >
              <h3 className="text-lg font-bold">
                My orders <span aria-hidden="true">→</span>
              </h3>
              <p className="mt-1 text-sm text-emerald-50/80">View order details and tracking</p>
            </Link>

            <Link
              href="/shop"
              className="rounded-2xl bg-lime-100 p-5 text-emerald-950 transition hover:bg-lime-200"
            >
              <h3 className="text-lg font-bold">
                Explore the shop <span aria-hidden="true">→</span>
              </h3>
              <p className="mt-1 text-sm text-emerald-900/70">Find your next everyday favorite</p>
            </Link>
          </div>
        </div>
      </div>
    </main>
  )
}
