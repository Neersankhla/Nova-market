'use client'

import { useState } from 'react'
import { useCart } from './CartProvider'

export default function AddToCartButton({
  product,
}: {
  product: {
    id: number
    name: string
    price: number
    imageUrl?: string | null
    description?: string | null
  }
}) {
  const { addToCart } = useCart()
  const [isAdded, setIsAdded] = useState(false)

  return (
    <button
      type="button"
      onClick={() => {
        addToCart(product)
        setIsAdded(true)
      }}
      className="w-full rounded-full bg-[#145a50] px-6 py-3.5 font-semibold text-white transition hover:bg-[#0c3934]"
    >
      {isAdded ? '✓ Added to your bag' : 'Add to bag'}
    </button>
  )
}
