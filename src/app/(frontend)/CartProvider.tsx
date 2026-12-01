'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'

type CartItem = {
  id: number
  name: string
  price: number
  imageUrl?: string | null
  description?: string | null
  quantity: number
}

function isCartItem(value: unknown): value is CartItem {
  if (typeof value !== 'object' || value === null) return false

  const item = value as Record<string, unknown>

  return (
    typeof item.id === 'number' &&
    typeof item.name === 'string' &&
    typeof item.price === 'number' &&
    typeof item.quantity === 'number'
  )
}

type CartContextType = {
  cart: CartItem[]
  isHydrated: boolean
  addToCart: (product: Omit<CartItem, 'quantity'>) => void
  updateQuantity: (id: number, quantity: number) => void
  removeFromCart: (id: number) => void
  clearCart: () => void
}

const CartContext = createContext<CartContextType | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([])
  const [hasHydrated, setHasHydrated] = useState(false)

  useEffect(() => {
    try {
      const savedCart = window.localStorage.getItem('cart')

      if (savedCart) {
        const parsedCart: unknown = JSON.parse(savedCart)
        setCart(Array.isArray(parsedCart) ? parsedCart.filter(isCartItem) : [])
      }
    } catch (error) {
      console.error('Unable to load the saved cart.', error)
    } finally {
      setHasHydrated(true)
    }
  }, [])

  useEffect(() => {
    if (!hasHydrated) return

    try {
      window.localStorage.setItem('cart', JSON.stringify(cart))
    } catch (error) {
      console.error('Unable to save the cart.', error)
    }
  }, [cart, hasHydrated])

  function addToCart(product: Omit<CartItem, 'quantity'>) {
    setCart((items) => {
      const existing = items.find((item) => item.id === product.id)

      if (existing) {
        return items.map((item) =>
          item.id === product.id ? { ...item, ...product, quantity: item.quantity + 1 } : item,
        )
      }

      return [...items, { ...product, quantity: 1 }]
    })
  }

  function updateQuantity(id: number, quantity: number) {
    if (quantity < 1) return

    setCart((items) => items.map((item) => (item.id === id ? { ...item, quantity } : item)))
  }

  function removeFromCart(id: number) {
    setCart((items) => items.filter((item) => item.id !== id))
  }

  function clearCart() {
    setCart([])
  }

  return (
    <CartContext.Provider
      value={{
        cart,
        isHydrated: hasHydrated,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)

  if (!context) throw new Error('useCart must be inside CartProvider')

  return context
}
