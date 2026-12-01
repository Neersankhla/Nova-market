'use client'

import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'

type WishlistContextValue = {
  savedProducts: Record<number, boolean>
  setProductSaved: (productId: number, saved: boolean) => void
}

const WishlistContext = createContext<WishlistContextValue | null>(null)

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [savedProducts, setSavedProducts] = useState<Record<number, boolean>>({})

  const setProductSaved = useCallback((productId: number, saved: boolean) => {
    setSavedProducts((products) => ({ ...products, [productId]: saved }))
  }, [])

  return (
    <WishlistContext.Provider value={{ savedProducts, setProductSaved }}>
      {children}
    </WishlistContext.Provider>
  )
}

export function useWishlist() {
  const context = useContext(WishlistContext)

  if (!context) throw new Error('useWishlist must be inside WishlistProvider')

  return context
}
