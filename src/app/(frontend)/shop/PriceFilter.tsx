'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'

export default function PriceFilter() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [min, setMin] = useState(searchParams.get('min') || '')
  const [max, setMax] = useState(searchParams.get('max') || '')

  function handleFilter() {
    const params = new URLSearchParams(searchParams.toString())

    if (min) params.set('min', min)
    else params.delete('min')

    if (max) params.set('max', max)
    else params.delete('max')

    router.push(`/shop?${params.toString()}`)
  }

  return (
    <div>
      <input
        type="number"
        placeholder="Min price"
        value={min}
        onChange={(e) => setMin(e.target.value)}
      />

      <input
        type="number"
        placeholder="Max price"
        value={max}
        onChange={(e) => setMax(e.target.value)}
      />

      <button onClick={handleFilter}>Apply Price Filter</button>
    </div>
  )
}
