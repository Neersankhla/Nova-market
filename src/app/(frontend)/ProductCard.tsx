import Link from 'next/link'
import ProductArt from './ProductArt'
import WishlistButton from './shop/WishlistButton'

export type StoreProduct = {
  id: number
  name: string
  price: number
  stockQuantity: number
  description?: string | null
  image?: { url?: string | null; alt?: string | null } | number | null
  category?: { id: number; name: string } | number | null
}

export default function ProductCard({
  product,
  initialSaved = false,
}: {
  product: StoreProduct
  initialSaved?: boolean
}) {
  const imageUrl = typeof product.image === 'object' ? product.image?.url : null
  const categoryName = typeof product.category === 'object' ? product.category?.name : null

  return (
    <article className="product-card-reveal group overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_8px_30px_rgba(15,23,42,0.04)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_48px_rgba(15,23,42,0.11)]">
      <div className="relative">
        <Link href={`/shop/${product.id}`} aria-label={`View ${product.name}`} className="block">
          <ProductArt
            name={product.name}
            imageUrl={imageUrl}
            className="product-card-art aspect-square w-full transition-transform duration-500 ease-out group-hover:scale-[1.035] group-focus-within:scale-[1.035]"
          />
        </Link>
        <div className="absolute right-4 top-4 rounded-full bg-white/90 p-2 shadow-sm backdrop-blur">
          <WishlistButton productId={product.id} initialSaved={initialSaved} />
        </div>
        <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-emerald-900 shadow-sm">
          In stock
        </span>
      </div>

      <div className="p-5">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-emerald-700">
          {categoryName || 'Everyday tech'}
        </p>
        <Link href={`/shop/${product.id}`} className="block">
          <h2 className="line-clamp-1 text-lg font-semibold tracking-tight text-slate-900 transition group-hover:text-emerald-800">
            {product.name}
          </h2>
        </Link>
        {product.description && (
          <p className="mt-1 line-clamp-1 text-sm text-slate-500">{product.description}</p>
        )}
        <div className="mt-5 flex items-center justify-between gap-3">
          <p className="text-xl font-bold text-slate-900">
            ₹{product.price.toLocaleString('en-IN')}
          </p>
          <Link
            href={`/shop/${product.id}`}
            className="rounded-full bg-emerald-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 focus-visible:outline-emerald-700"
          >
            View item
          </Link>
        </div>
      </div>
    </article>
  )
}
