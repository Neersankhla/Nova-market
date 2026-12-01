import Link from 'next/link'
import { getPayload } from 'payload'
import config from '@/payload.config'
import ProductCard from './ProductCard'
import FeaturedProductCarousel from './FeaturedProductCarousel'

export default async function HomePage() {
  const payload = await getPayload({ config })
  const products = await payload.find({
    collection: 'products',
    depth: 1,
    pagination: false,
    sort: '-createdAt',
    where: {
      and: [{ inStock: { equals: true } }, { stockQuantity: { greater_than: 0 } }],
    },
    overrideAccess: true,
  })

  const featuredProducts = products.docs.map((product) => ({
    id: product.id,
    name: product.name,
    imageUrl: typeof product.image === 'object' ? product.image?.url : null,
  }))
  const productCards = products.docs.slice(0, 4)

  return (
    <main>
      <section className="px-4 pb-10 pt-6 sm:px-6 lg:px-8 lg:pt-8">
        <div className="mx-auto grid max-w-7xl overflow-hidden rounded-[2rem] bg-[#102e2b] text-white shadow-[0_24px_70px_rgba(16,46,43,0.18)] md:min-h-[480px] md:grid-cols-[1.05fr_0.95fr]">
          <div className="flex flex-col items-start justify-center px-7 py-12 sm:px-12 lg:px-16 lg:py-16">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-lime-200">
              <span className="h-2 w-2 rounded-full bg-lime-300" />A better kind of everyday
            </p>
            <h1 className="max-w-xl text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              Good tech.
              <span className="mt-2 block text-lime-200">Good days.</span>
            </h1>
            <p className="mt-6 max-w-lg text-base leading-7 text-emerald-50/75 sm:text-lg">
              Thoughtfully chosen essentials that make work, play, and everything in between feel
              just a little better.
            </p>
            <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link
                href="/shop"
                className="inline-flex items-center justify-center rounded-full bg-lime-200 px-7 py-3.5 font-bold text-emerald-950 transition hover:bg-lime-100"
              >
                Explore the shop{' '}
                <span className="ml-2" aria-hidden="true">
                  →
                </span>
              </Link>
              <Link
                href="/shop#catalog"
                className="inline-flex items-center justify-center rounded-full border border-white/25 px-7 py-3.5 font-semibold text-white transition hover:bg-white/10"
              >
                Find your next favorite
              </Link>
            </div>
            <div className="mt-9 flex flex-wrap gap-x-6 gap-y-2 text-sm text-emerald-50/70">
              <span>✓ Carefully selected</span>
              <span>✓ Secure checkout</span>
              <span>✓ Free delivery over ₹999</span>
            </div>
          </div>

          <div className="relative flex min-h-72 items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_55%_45%,#d7ed8a_0%,#8ab59d_35%,#23635a_72%,#17463f_100%)] px-8 py-12 md:min-h-full">
            <div className="absolute left-1/2 top-1/2 h-[22rem] w-[22rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/25" />
            <div className="absolute left-1/2 top-1/2 h-[17rem] w-[17rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/25" />
            {featuredProducts.length > 0 ? (
              <FeaturedProductCarousel products={featuredProducts} />
            ) : (
              <div className="relative z-10 text-center">
                <span className="text-8xl" aria-hidden="true">
                  ✦
                </span>
                <p className="mt-4 font-semibold text-white">Thoughtful things, coming together.</p>
              </div>
            )}
            <span className="absolute right-8 top-8 rounded-full bg-white/20 px-4 py-2 text-xs font-bold uppercase tracking-widest text-white backdrop-blur">
              Made to be useful
            </span>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-3 px-4 py-4 sm:grid-cols-3 sm:px-6 lg:px-8">
        {[
          {
            icon: '✦',
            title: 'Good things, picked well',
            detail: 'Quality essentials without the guesswork.',
          },
          {
            icon: '↗',
            title: 'Easy from start to finish',
            detail: 'A smoother way to find what you need.',
          },
          {
            icon: '♡',
            title: 'Here when you need us',
            detail: 'Friendly support for every order.',
          },
        ].map((benefit) => (
          <div
            key={benefit.title}
            className="flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-white p-5"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-xl text-emerald-800">
              {benefit.icon}
            </span>
            <div>
              <h2 className="text-sm font-bold text-slate-900">{benefit.title}</h2>
              <p className="mt-1 text-sm text-slate-500">{benefit.detail}</p>
            </div>
          </div>
        ))}
      </section>

      <section id="featured" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">
              The good stuff
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
              Favorites for every day
            </h2>
          </div>
          <Link
            href="/shop"
            className="font-semibold text-emerald-800 transition hover:text-emerald-600"
          >
            Shop everything <span aria-hidden="true">→</span>
          </Link>
        </div>
        {productCards.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {productCards.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <h3 className="text-xl font-semibold text-slate-900">
              Your next favorite is on its way
            </h3>
            <p className="mt-2 text-slate-500">Check back soon for new arrivals.</p>
          </div>
        )}
      </section>

      <section className="mx-4 mb-8 overflow-hidden rounded-[2rem] bg-[#e6eddf] sm:mx-6 lg:mx-auto lg:max-w-7xl">
        <div className="flex flex-col items-start justify-between gap-6 px-7 py-9 sm:flex-row sm:items-center sm:px-12 sm:py-12">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-800">
              Stay in the know
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
              Your next favorite is one click away.
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex shrink-0 items-center justify-center rounded-full bg-[#145a50] px-7 py-3.5 font-bold text-white transition hover:bg-[#0c3934]"
          >
            Browse the collection
          </Link>
        </div>
      </section>
    </main>
  )
}
