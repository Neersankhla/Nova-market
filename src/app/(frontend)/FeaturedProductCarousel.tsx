'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import ProductArt from './ProductArt'

export type FeaturedProduct = {
  id: number
  name: string
  imageUrl?: string | null
}

export default function FeaturedProductCarousel({ products }: { products: FeaturedProduct[] }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [direction, setDirection] = useState<1 | -1>(1)
  const [isHovered, setIsHovered] = useState(false)
  const [isFocused, setIsFocused] = useState(false)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)
  const isPaused = isHovered || isFocused

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updatePreference = () => setPrefersReducedMotion(mediaQuery.matches)

    updatePreference()
    mediaQuery.addEventListener('change', updatePreference)

    return () => mediaQuery.removeEventListener('change', updatePreference)
  }, [])

  useEffect(() => {
    if (products.length < 2 || isPaused || prefersReducedMotion) return

    const timer = window.setTimeout(() => {
      setDirection(1)
      setActiveIndex((index) => (index + 1) % products.length)
    }, 5000)

    return () => window.clearTimeout(timer)
  }, [activeIndex, isPaused, prefersReducedMotion, products.length])

  if (products.length === 0) return null

  const changeSlide = (nextDirection: -1 | 1) => {
    setDirection(nextDirection)
    setActiveIndex((index) => (index + nextDirection + products.length) % products.length)
  }

  const selectSlide = (index: number) => {
    const forwardDistance = (index - activeIndex + products.length) % products.length
    const backwardDistance = forwardDistance - products.length
    setDirection(forwardDistance <= Math.abs(backwardDistance) ? 1 : -1)
    setActiveIndex(index)
  }

  return (
    <div
      role="region"
      aria-label="Featured products"
      aria-roledescription="carousel"
      aria-live="off"
      className="relative z-10 w-full max-w-sm"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setIsFocused(true)}
      onBlurCapture={(event) => {
        if (
          !(event.relatedTarget instanceof Node) ||
          !event.currentTarget.contains(event.relatedTarget)
        ) {
          setIsFocused(false)
        }
      }}
    >
      <div className="relative h-72 overflow-hidden sm:h-80">
        {products.map((product, index) => {
          const slideOffset = (index - activeIndex + products.length) % products.length
          const wrapsBackward =
            slideOffset > products.length / 2 ||
            (products.length % 2 === 0 && slideOffset === products.length / 2 && direction === 1)
          const position = wrapsBackward ? slideOffset - products.length : slideOffset
          const isActive = index === activeIndex

          return (
            <Link
              key={product.id}
              href={`/shop/${product.id}`}
              aria-label={`View ${product.name}`}
              aria-hidden={!isActive}
              tabIndex={isActive ? 0 : -1}
              className={`featured-product-slide absolute inset-0 block transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                product.imageUrl ? 'mix-blend-multiply' : ''
              }`}
              style={{ transform: `translateX(${position * 100}%)` }}
            >
              <ProductArt
                name={product.name}
                imageUrl={product.imageUrl}
                className="mx-auto aspect-square h-full w-auto"
                clearBackground
              />
            </Link>
          )
        })}

        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 left-12 right-12 z-10 truncate rounded-full bg-white/90 px-4 py-2 text-center text-sm font-bold text-slate-900 shadow-lg"
        >
          Meet {products[activeIndex].name}
        </span>

        {products.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous featured product"
              onClick={() => changeSlide(-1)}
              className="absolute left-1 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-lg font-bold text-emerald-950 shadow-md backdrop-blur transition hover:scale-105 hover:bg-white"
            >
              <span aria-hidden="true">←</span>
            </button>
            <button
              type="button"
              aria-label="Next featured product"
              onClick={() => changeSlide(1)}
              className="absolute right-1 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-lg font-bold text-emerald-950 shadow-md backdrop-blur transition hover:scale-105 hover:bg-white"
            >
              <span aria-hidden="true">→</span>
            </button>
          </>
        )}
      </div>

      {products.length > 1 && (
        <div
          role="group"
          aria-label="Choose a featured product"
          className="mt-4 flex justify-center gap-2"
        >
          {products.map((product, index) => (
            <button
              key={product.id}
              type="button"
              aria-label={`Show ${product.name}`}
              aria-current={index === activeIndex ? 'true' : undefined}
              onClick={() => selectSlide(index)}
              className={`h-2.5 rounded-full transition-all duration-300 ${
                index === activeIndex ? 'w-7 bg-lime-200' : 'w-2.5 bg-white/60 hover:bg-white'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  )
}
