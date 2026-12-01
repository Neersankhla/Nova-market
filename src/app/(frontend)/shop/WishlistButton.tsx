'use client'

import { useEffect, useState } from 'react'
import { useWishlist } from '../WishlistProvider'

export default function WishlistButton({
  productId,
  initialSaved,
}: {
  productId: number
  initialSaved: boolean
}) {
  const { savedProducts, setProductSaved } = useWishlist()
  const saved = savedProducts[productId] ?? initialSaved
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setProductSaved(productId, initialSaved)
  }, [initialSaved, productId, setProductSaved])

  async function handleWishlist() {
    setLoading(true)

    try {
      const response = await fetch(saved ? `/api/wishlist/${productId}` : '/api/wishlist', {
        method: saved ? 'DELETE' : 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        ...(!saved && {
          body: JSON.stringify({ productId }),
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        alert(result.message || 'Something went wrong')
        return
      }

      setProductSaved(productId, !saved)
    } catch {
      alert('Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      type="button"
      onClick={handleWishlist}
      disabled={loading}
      aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
      aria-pressed={saved}
      className="wishlist-button flex h-9 w-9 items-center justify-center rounded-full text-xl text-slate-600 transition duration-200 hover:scale-110 hover:bg-rose-50 hover:text-rose-600 active:scale-95 disabled:opacity-50"
    >
      {loading ? '...' : saved ? '❤️' : '🤍'}
    </button>
  )
}
