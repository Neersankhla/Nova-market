import { getPayload } from 'payload'
import config from '@/payload.config'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import RemoveWishlistButton from './RemoveWishlistButton'
import ProductArt from '../ProductArt'

export default async function WishlistPage() {
  const cookieStore = await cookies()
  const payload = await getPayload({ config })

  const headers = new Headers()
  headers.set('Cookie', cookieStore.toString())

  const { user } = await payload.auth({ headers })

  if (!user) redirect('/login')

  const result = await payload.find({
    collection: 'wishlists',
    where: {
      customer: { equals: user.id },
    },
    depth: 2,
    limit: 1,
    overrideAccess: true,
  })

  const wishlist = result.docs[0]

  const products = wishlist?.products || []

  return (
    <main className="min-h-[65vh] bg-[#f6f7f5] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">
          Saved for later
        </p>
        <h1 className="mb-8 mt-2 text-3xl font-semibold tracking-tight text-slate-950">
          Your wishlist
        </h1>

        {products.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-white px-6 py-14 text-center shadow-sm">
            <span className="text-5xl text-rose-400" aria-hidden="true">
              ♡
            </span>
            <h2 className="mt-4 text-xl font-semibold text-slate-900">Nothing saved just yet</h2>
            <p className="mt-2 text-slate-500">
              Tap the heart on anything you love and it will be waiting here.
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-flex rounded-full bg-[#145a50] px-5 py-3 font-semibold text-white transition hover:bg-[#0c3934]"
            >
              Explore the shop
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((item) => {
              const product = typeof item === 'object' ? item : null

              if (!product) return null
              const imageUrl = typeof product.image === 'object' ? product.image?.url : null

              return (
                <article
                  key={product.id}
                  className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
                >
                  <Link href={`/shop/${product.id}`} className="block">
                    <ProductArt
                      name={product.name}
                      imageUrl={imageUrl}
                      className="aspect-square w-full"
                    />
                  </Link>
                  <div className="flex items-center justify-between gap-4 p-5">
                    <div className="min-w-0">
                      <Link
                        href={`/shop/${product.id}`}
                        className="font-semibold text-slate-900 hover:text-emerald-800"
                      >
                        {product.name}
                      </Link>
                      <p className="mt-1 font-bold text-emerald-800">
                        ₹{product.price.toLocaleString('en-IN')}
                      </p>
                    </div>
                    <RemoveWishlistButton productId={Number(product.id)} />
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>
    </main>
  )
}
