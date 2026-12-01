import React from 'react'
import './styles.css'
import { CartProvider } from './CartProvider'
import { WishlistProvider } from './WishlistProvider'
import StorefrontHeader, { StorefrontFooter } from './StorefrontHeader'

export const metadata = {
  description: 'Thoughtful tech and useful essentials, chosen for everyday living.',
  title: 'Nova Market — Everyday Tech',
}

export default async function RootLayout(props: { children: React.ReactNode }) {
  const { children } = props

  return (
    <html lang="en">
      <body>
        <CartProvider>
          <WishlistProvider>
            <StorefrontHeader />
            <div className="min-h-[65vh]">{children}</div>
            <StorefrontFooter />
          </WishlistProvider>
        </CartProvider>
      </body>
    </html>
  )
}
