import { getPayload } from 'payload'
import config from '@/payload.config'
import { notFound } from 'next/navigation'
import AddToCartButton from '../../AddToCartButton'
import ReviewForm from '../ReviewForm'
import Link from 'next/link'
import ProductArt from '../../ProductArt'

export default async function ProductDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  const payload = await getPayload({ config })

  let product

  try {
    product = await payload.findByID({
      collection: 'products',
      id,
      depth: 1,
    })
  } catch {
    notFound()
  }

  // Fetch product reviews
  const reviews = await payload.find({
    collection: 'reviews',
    where: {
      and: [
        {
          product: {
            equals: product.id,
          },
        },
        {
          isApproved: {
            equals: true,
          },
        },
      ],
    },
    depth: 1,
    sort: '-createdAt',
    pagination: false,
  })

  // Calculate average rating
  const totalReviews = reviews.docs.length

  const averageRating =
    totalReviews > 0
      ? reviews.docs.reduce((sum, review) => sum + review.rating, 0) / totalReviews
      : 0
  const imageUrl = typeof product.image === 'object' ? product.image?.url : null

  return (
    <main className="min-h-screen bg-[#f6f7f5] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/shop"
          className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 hover:text-emerald-600"
        >
          <span aria-hidden="true">←</span> Back to shop
        </Link>
        <div className="grid overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm md:grid-cols-2">
          <ProductArt
            name={product.name}
            imageUrl={imageUrl}
            className="aspect-square w-full"
          />

          <div className="flex flex-col justify-center p-6 sm:p-10 lg:p-14">
            <p className="mb-4 inline-flex w-fit items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold uppercase tracking-widest text-emerald-800">
              <span className="h-2 w-2 rounded-full bg-emerald-600" />
              {product.stockQuantity > 0 ? 'Ready to ship' : 'Currently unavailable'}
            </p>
            <h1 className="text-3xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-4xl">
              {product.name}
            </h1>
            <p className="mt-4 text-3xl font-bold text-emerald-800">
              ₹{product.price.toLocaleString('en-IN')}
            </p>
            <p className="mt-5 leading-7 text-slate-600">{product.description}</p>
            <div className="mt-6 flex items-center gap-2 text-sm text-slate-500">
              <span className="font-semibold text-slate-800">Availability</span>
              <span>·</span>
              <span>
                {product.stockQuantity > 0 ? `${product.stockQuantity} in stock` : 'Out of stock'}
              </span>
            </div>

            <div className="mt-8">
              {product.stockQuantity > 0 && product.inStock ? (
                <AddToCartButton
                  product={{
                    id: product.id,
                    name: product.name,
                    price: product.price,
                    imageUrl,
                    description: product.description,
                  }}
                />
              ) : (
                <button
                  disabled
                  className="w-full cursor-not-allowed rounded-full bg-slate-200 px-6 py-3.5 font-semibold text-slate-500"
                >
                  Out of stock
                </button>
              )}
            </div>

            <div className="mt-7 grid grid-cols-2 gap-3 border-t border-slate-100 pt-6 text-xs font-medium text-slate-500">
              <span>✓ Secure checkout</span>
              <span>✓ Carefully packed</span>
            </div>
          </div>
        </div>
      </div>

      <section className="mx-auto mt-12 max-w-6xl">
        <div className="mb-6">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">
            From the community
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">
            Customer reviews
          </h2>
        </div>

        {totalReviews > 0 && (
          <div className="mb-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-3xl font-bold text-slate-900">{averageRating.toFixed(1)} / 5</p>

            <p className="my-2 text-xl text-yellow-500">
              {'★'.repeat(Math.round(averageRating))}
              {'☆'.repeat(5 - Math.round(averageRating))}
            </p>

            <p className="text-sm text-slate-500">Based on {totalReviews} reviews</p>
          </div>
        )}

        {totalReviews === 0 ? (
          <p className="rounded-2xl border border-slate-200 bg-white p-5 text-slate-500">
            No reviews yet. Be the first to share your experience.
          </p>
        ) : (
          <div className="space-y-4">
            {reviews.docs.map((review) => (
              <div key={review.id} className="rounded-2xl border border-slate-200 bg-white p-5">
                <h3 className="font-bold text-slate-900">{review.title}</h3>

                <p className="my-2 text-yellow-500">
                  {'★'.repeat(review.rating)}
                  {'☆'.repeat(5 - review.rating)}
                </p>

                <p className="text-slate-700">{review.comment}</p>

                <p className="mt-2 text-sm text-slate-500">
                  By {typeof review.customer === 'object' ? review.customer.email : 'Customer'}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="mx-auto mt-10 max-w-6xl rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="mb-5 text-xl font-semibold text-slate-900">Leave a review</h2>
        <ReviewForm productId={product.id} />
      </div>
    </main>
  )
}
