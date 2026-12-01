import { getPayload } from 'payload'
import config from '@/payload.config'
import Link from 'next/link'
import { headers } from 'next/headers'
import CategoryFilter from './CategoryFilter'
import ProductCard from '../ProductCard'

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{
    search?: string | string[]
    category?: string | string[]
    min?: string | string[]
    max?: string | string[]
    sort?: string | string[]
    page?: string | string[]
  }>
}) {
  const params = await searchParams
  const search = (Array.isArray(params.search) ? params.search[0] : params.search)?.trim() ?? ''
  const category = Array.isArray(params.category)
    ? (params.category[0] ?? '')
    : (params.category ?? '')
  const minInput = Array.isArray(params.min) ? (params.min[0] ?? '') : (params.min ?? '')
  const maxInput = Array.isArray(params.max) ? (params.max[0] ?? '') : (params.max ?? '')
  const sortInput = Array.isArray(params.sort) ? (params.sort[0] ?? '') : (params.sort ?? '')
  const pageInput = Array.isArray(params.page) ? (params.page[0] ?? '') : (params.page ?? '')
  const allowedSortOptions = ['price', '-price', '-createdAt'] as const
  const sort = allowedSortOptions.find((option) => option === sortInput) ?? '-createdAt'
  const parsedPage = Number(pageInput)
  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1
  const parsedMin = minInput.trim() ? Number(minInput) : undefined
  const parsedMax = maxInput.trim() ? Number(maxInput) : undefined
  const minPrice =
    parsedMin !== undefined && Number.isFinite(parsedMin) && parsedMin >= 0 ? parsedMin : undefined
  const maxPrice =
    parsedMax !== undefined && Number.isFinite(parsedMax) && parsedMax >= 0 ? parsedMax : undefined
  const invalidPriceRange = minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice
  const payload = await getPayload({ config })
  const requestHeaders = await headers()
  const { user } = await payload.auth({ headers: requestHeaders })

  const [categoryResults, productResults, wishlistResults] = await Promise.all([
    payload.find({
      collection: 'categories',
      limit: 100,
      sort: 'name',
    }),
    payload.find({
      collection: 'products',
      depth: 1,
      limit: 6,
      page,
      where: {
        and: [
          { inStock: { equals: true } },
          { stockQuantity: { greater_than: 0 } },
          ...(search ? [{ name: { contains: search } }] : []),
          ...(category ? [{ category: { equals: category } }] : []),
          ...(minPrice !== undefined ? [{ price: { greater_than_equal: minPrice } }] : []),
          ...(maxPrice !== undefined ? [{ price: { less_than_equal: maxPrice } }] : []),
        ],
      },
      sort,
    }),
    user
      ? payload.find({
          collection: 'wishlists',
          depth: 0,
          limit: 1,
          where: { customer: { equals: user.id } },
          overrideAccess: true,
        })
      : Promise.resolve(null),
  ])
  const products = productResults
  const categories = categoryResults.docs.map(({ id, name }) => ({ id, name }))
  const savedProductIds = new Set(
    (wishlistResults?.docs[0]?.products ?? []).map((product) =>
      typeof product === 'object' ? product.id : product,
    ),
  )
  const buildPageHref = (targetPage: number) => {
    const query = new URLSearchParams()

    if (search) query.set('search', search)
    if (category) query.set('category', category)
    if (minPrice !== undefined) query.set('min', String(minPrice))
    if (maxPrice !== undefined) query.set('max', String(maxPrice))
    if (sort !== '-createdAt') query.set('sort', sort)
    query.set('page', String(targetPage))

    return `/shop?${query.toString()}`
  }

  return (
    <main className="min-h-screen bg-[#f6f7f5] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-9 overflow-hidden rounded-[2rem] bg-[#102e2b] px-7 py-9 text-white sm:px-10 sm:py-12">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-lime-200">
            A little something for every day
          </p>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-5">
            <div>
              <h1 className="!m-0 text-3xl font-semibold tracking-tight sm:text-5xl">
                Find your new favorite.
              </h1>
              <p className="mt-3 max-w-2xl text-sm text-emerald-50/75 sm:text-base">
                Useful, thoughtfully picked tech to make everyday life a bit easier.
              </p>
            </div>
            <p className="rounded-full border border-white/20 px-4 py-2 text-sm text-white/80">
              {products.totalDocs} thoughtfully picked {products.totalDocs === 1 ? 'item' : 'items'}
            </p>
          </div>
        </div>

        <section id="catalog" className="scroll-mt-32">
          <form
            action="/shop"
            method="get"
            role="search"
            className="mb-4 grid grid-cols-1 gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto]"
          >
            {category && <input type="hidden" name="category" value={category} />}
            <div>
              <label
                htmlFor="product-search"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Search products
              </label>
              <input
                id="product-search"
                name="search"
                type="search"
                defaultValue={search}
                placeholder="Search by name..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-100"
              />
            </div>
            <div>
              <label htmlFor="min-price" className="mb-1 block text-sm font-medium text-gray-700">
                Minimum price (₹)
              </label>
              <input
                id="min-price"
                name="min"
                type="number"
                min="0"
                step="any"
                inputMode="decimal"
                defaultValue={minPrice ?? ''}
                placeholder="No minimum"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-100"
              />
            </div>
            <div>
              <label htmlFor="max-price" className="mb-1 block text-sm font-medium text-gray-700">
                Maximum price (₹)
              </label>
              <input
                id="max-price"
                name="max"
                type="number"
                min="0"
                step="any"
                inputMode="decimal"
                defaultValue={maxPrice ?? ''}
                placeholder="No maximum"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-100"
              />
            </div>
            <div>
              <label
                htmlFor="product-sort"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Sort by
              </label>
              <select
                id="product-sort"
                name="sort"
                defaultValue={sort}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-100"
              >
                <option value="-createdAt">Newest</option>
                <option value="price">Price: Low to high</option>
                <option value="-price">Price: High to low</option>
              </select>
            </div>
            <div className="flex items-end gap-2">
              <button
                type="submit"
                className="rounded-xl bg-[#145a50] px-5 py-3 font-semibold text-white transition hover:bg-[#0c3934] focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2"
              >
                Apply
              </button>
              {(search ||
                minPrice !== undefined ||
                maxPrice !== undefined ||
                sort !== '-createdAt') && (
                <Link
                  href={category ? `/shop?category=${encodeURIComponent(category)}` : '/shop'}
                  className="inline-flex items-center rounded-xl border border-slate-200 px-4 py-3 font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Clear
                </Link>
              )}
            </div>
          </form>

          <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
            <CategoryFilter categories={categories} />
            <p className="text-sm text-slate-500">Free delivery on orders over ₹999</p>
          </div>

          {invalidPriceRange && (
            <p
              role="alert"
              className="mb-6 rounded-xl bg-rose-50 p-4 text-sm font-medium text-rose-700"
            >
              Minimum price cannot be greater than maximum price.
            </p>
          )}

          {products.docs.length === 0 ? (
            <div className="rounded-3xl border border-slate-200 bg-white px-6 py-16 text-center">
              <p className="text-3xl" aria-hidden="true">
                ⌕
              </p>
              <h2 className="mt-3 text-xl font-semibold text-slate-900">
                Nothing matched this time
              </h2>
              <p className="mt-2 text-slate-500">
                {search || category
                  ? 'Try another search or clear a filter to see more in-stock items.'
                  : 'We are getting the collection ready. Check back soon.'}
              </p>
              {(search || category || minPrice !== undefined || maxPrice !== undefined) && (
                <Link
                  href="/shop"
                  className="mt-5 inline-flex rounded-full bg-[#145a50] px-5 py-3 font-semibold text-white"
                >
                  Clear filters
                </Link>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {products.docs.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  initialSaved={savedProductIds.has(Number(product.id))}
                />
              ))}
            </div>
          )}

          {products.totalPages > 1 && (
            <nav
              aria-label="Product pagination"
              className="mt-8 flex flex-wrap items-center justify-center gap-4"
            >
              {products.hasPrevPage && typeof products.prevPage === 'number' && (
                <Link
                  href={buildPageHref(products.prevPage)}
                  rel="prev"
                  className="rounded-lg border border-gray-300 bg-white px-4 py-2 font-semibold text-gray-700 transition hover:bg-gray-100"
                >
                  Previous
                </Link>
              )}
              <span className="text-sm font-medium text-gray-600">
                Page {products.page} of {products.totalPages}
              </span>
              {products.hasNextPage && typeof products.nextPage === 'number' && (
                <Link
                  href={buildPageHref(products.nextPage)}
                  rel="next"
                  className="rounded-lg border border-gray-300 bg-white px-4 py-2 font-semibold text-gray-700 transition hover:bg-gray-100"
                >
                  Next
                </Link>
              )}
            </nav>
          )}
        </section>
      </div>
    </main>
  )
}
