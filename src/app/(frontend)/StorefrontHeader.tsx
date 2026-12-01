import { getPayload } from 'payload'
import { headers } from 'next/headers'
import Link from 'next/link'
import config from '@/payload.config'
import CartCount from './CartCount'
import LogoutButton from './LogoutButton'

export default async function StorefrontHeader() {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await headers() })

  return (
    <>
      <div className="bg-[#103c36] px-4 py-2 text-center text-xs font-medium tracking-wide text-white sm:text-sm">
        Thoughtful tech, made for every day <span className="px-2 text-lime-200">·</span>
        Free delivery on orders over ₹999
      </div>
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 shadow-[0_4px_18px_rgba(15,23,42,0.04)] backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-3" aria-label="Nova Market home">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#145a50] text-xl font-black text-lime-200 shadow-sm">
              N
            </span>
            <span className="leading-tight">
              <span className="block text-lg font-extrabold tracking-[0.12em] text-slate-900">
                NOVA
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                Everyday tech
              </span>
            </span>
          </Link>

          <nav
            aria-label="Main navigation"
            className="order-3 flex w-full items-center gap-1 overflow-x-auto whitespace-nowrap pb-1 text-sm font-medium text-slate-600 sm:order-2 sm:w-auto sm:pb-0"
          >
            <Link
              href="/shop"
              className="rounded-full px-3 py-2 transition hover:bg-emerald-50 hover:text-emerald-900"
            >
              Shop
            </Link>
            <Link
              href="/shop#catalog"
              className="rounded-full px-3 py-2 transition hover:bg-emerald-50 hover:text-emerald-900"
            >
              Discover
            </Link>
            {user && (
              <Link
                href="/my-orders"
                className="rounded-full px-3 py-2 transition hover:bg-emerald-50 hover:text-emerald-900"
              >
                My orders
              </Link>
            )}
          </nav>

          <div className="order-2 flex items-center gap-2 sm:order-3">
            <Link
              href="/wishlist"
              aria-label="Open wishlist"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-lg text-slate-700 transition hover:border-emerald-200 hover:bg-emerald-50"
            >
              ♡
            </Link>
            <Link
              href={user ? '/account' : '/login'}
              className="hidden rounded-full px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 sm:block"
            >
              {user ? 'Account' : 'Sign in'}
            </Link>
            <CartCount />
            {user ? (
              <div className="hidden sm:block">
                <LogoutButton />
              </div>
            ) : (
              <Link
                href="/register"
                className="hidden rounded-full bg-lime-200 px-4 py-2 text-sm font-bold text-emerald-950 transition hover:bg-lime-300 sm:block"
              >
                Join free
              </Link>
            )}
          </div>
        </div>
      </header>
    </>
  )
}

export function StorefrontFooter() {
  return (
    <footer className="mt-16 bg-[#102e2b] text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
        <div>
          <p className="text-xl font-extrabold tracking-[0.14em]">NOVA</p>
          <p className="mt-3 max-w-sm text-sm leading-6 text-emerald-100/70">
            Good design. Useful technology. A little more joy in the everyday.
          </p>
        </div>
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.14em] text-lime-200">Explore</p>
          <div className="mt-4 flex flex-col gap-2 text-sm text-emerald-50/80">
            <Link href="/shop" className="hover:text-white">
              Shop all
            </Link>
            <Link href="/cart" className="hover:text-white">
              Your cart
            </Link>
            <Link href="/wishlist" className="hover:text-white">
              Wishlist
            </Link>
          </div>
        </div>
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.14em] text-lime-200">
            Your account
          </p>
          <div className="mt-4 flex flex-col gap-2 text-sm text-emerald-50/80">
            <Link href="/account" className="hover:text-white">
              Account
            </Link>
            <Link href="/my-orders" className="hover:text-white">
              Order tracking
            </Link>
            <Link href="/login" className="hover:text-white">
              Sign in
            </Link>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-4 text-center text-xs text-emerald-100/55">
        © {new Date().getFullYear()} Nova Market. Made for everyday living.
      </div>
    </footer>
  )
}
