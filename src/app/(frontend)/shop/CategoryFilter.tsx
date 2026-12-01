'use client'

import { useRouter, useSearchParams } from 'next/navigation'

type CategoryOption = {
  id: number
  name: string
}

export default function CategoryFilter({ categories }: { categories: CategoryOption[] }) {
  const router = useRouter()
  const searchParams = useSearchParams()

  function handleChange(category: string) {
    const params = new URLSearchParams(searchParams.toString())

    if (category) {
      params.set('category', category)
    } else {
      params.delete('category')
    }

    params.delete('page')
    router.push(`/shop?${params.toString()}`)
  }

  return (
    <select
      aria-label="Filter products by category"
      value={searchParams.get('category') || ''}
      onChange={(e) => handleChange(e.target.value)}
      className="w-full max-w-xs rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
    >
      <option value="">All Categories</option>
      {categories.map((category) => (
        <option key={category.id} value={category.id}>
          {category.name}
        </option>
      ))}
    </select>
  )
}
