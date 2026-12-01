'use client'

import Link from 'next/link'
import { useCart } from './CartProvider'

export default function CartCount() {
  const { cart } = useCart()

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <Link
      href="/cart"
      aria-label={`Open cart, ${totalItems} ${totalItems === 1 ? 'item' : 'items'}`}
      className="inline-flex items-center gap-2 rounded-full bg-[#145a50] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#0c3934]"
    >
      <span aria-hidden="true">Bag</span>
      <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-lime-200 px-1 text-[11px] text-emerald-950">
        {totalItems}
      </span>
    </Link>
  )
}
