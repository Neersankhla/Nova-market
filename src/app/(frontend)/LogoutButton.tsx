'use client'

import { useRouter } from 'next/navigation'

export default function LogoutButton() {
  const router = useRouter()

  async function handleLogout() {
    const response = await fetch('/api/users/logout', {
      method: 'POST',
      credentials: 'include',
    })

    if (response.ok) {
      router.push('/login')
      router.refresh()
    } else {
      alert('Logout failed. Please try again.')
    }
  }

  return (
    <button
      onClick={handleLogout}
      className="rounded-full px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-rose-50 hover:text-rose-700"
    >
      Sign out
    </button>
  )
}
