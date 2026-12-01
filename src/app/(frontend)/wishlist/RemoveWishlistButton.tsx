'use client'

import { useRouter } from 'next/navigation'
import { useWishlist } from '../WishlistProvider'

export default function RemoveWishlistButton({ productId }: { productId: number }) {
  const router = useRouter()
  const { setProductSaved } = useWishlist()

  async function removeProduct() {
    const response = await fetch(`/api/wishlist/${productId}`, {
      method: 'DELETE',
    })

    if (response.ok) {
      setProductSaved(productId, false)
      router.refresh()
    } else {
      alert('Unable to remove product')
    }
  }

  return (
    <button
      type="button"
      onClick={removeProduct}
      aria-label="Remove from wishlist"
      className="shrink-0 rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
    >
      Remove
    </button>
  )
}
