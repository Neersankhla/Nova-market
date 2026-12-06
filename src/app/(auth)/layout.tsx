import React from 'react'
import '../(frontend)/styles.css'

export const metadata = {
  description: 'Sign in or create your Nova Market account.',
  title: 'Nova Market — Account',
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-white">{children}</body>
    </html>
  )
}
