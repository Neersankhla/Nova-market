'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Suspense } from 'react'

function OrderSuccessContent() {
  const searchParams = useSearchParams()
  const orderId = searchParams.get('id')

  return (
    <main className="flex min-h-[65vh] items-center justify-center bg-[#f6f7f5] p-4 sm:p-6">
      <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-7 text-center shadow-sm sm:p-10">
        <div
          className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-3xl text-emerald-700"
          aria-hidden="true"
        >
          ✓
        </div>

        <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">All set</p>
        <h1 className="mb-3 mt-2 text-3xl font-semibold tracking-tight text-slate-950">
          Order placed successfully
        </h1>

        <p className="mb-4 text-slate-600">
          Thank you for choosing Nova Market. We’ll take it from here.
        </p>

        {orderId && (
          <p className="mb-6 rounded-xl bg-slate-50 p-3 font-semibold text-slate-700">
            Your order number: #{orderId}
          </p>
        )}

        <Link
          href="/my-orders"
          className="mr-2 inline-flex rounded-full bg-[#145a50] px-6 py-3 font-semibold text-white transition hover:bg-[#0c3934]"
        >
          Track order
        </Link>
        <Link
          href="/shop"
          className="mt-3 inline-flex rounded-full border border-slate-200 px-6 py-3 font-semibold text-slate-700 transition hover:bg-slate-50 sm:mt-0"
        >
          Continue shopping
        </Link>
      </div>
    </main>
  )
}

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={<p className="p-8">Loading...</p>}>
      <OrderSuccessContent />
    </Suspense>
  )
}
