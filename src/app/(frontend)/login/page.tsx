'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function LoginPage() {
  const router = useRouter()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch('/api/users/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.errors?.[0]?.message || 'Login failed')
      }

      alert('Login successful!')
      const redirectTo = new URLSearchParams(window.location.search).get('redirect')
      router.push(redirectTo === '/checkout' ? redirectTo : '/shop')
      router.refresh()
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-[65vh] items-center justify-center bg-[#f6f7f5] px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">
          Welcome back
        </p>
        <h1 className="mb-2 mt-2 text-3xl font-semibold tracking-tight text-slate-950">Sign in</h1>
        <p className="mb-6 text-sm text-slate-500">Pick up right where you left off.</p>

        <form onSubmit={handleLogin} className="space-y-4">
          <input
            type="email"
            placeholder="Email"
            autoComplete="email"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            autoComplete="current-password"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[#145a50] p-3 font-semibold text-white transition hover:bg-[#0c3934] disabled:opacity-60"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="mt-4 space-y-2 text-sm">
          <p>
            Need an account?{' '}
            <Link
              href="/register"
              onClick={(event) => {
                if (new URLSearchParams(window.location.search).get('redirect') === '/checkout') {
                  event.preventDefault()
                  router.push('/register?redirect=%2Fcheckout')
                }
              }}
              className="font-semibold text-emerald-800 hover:text-emerald-600"
            >
              Register
            </Link>
          </p>
          <p>
            <Link
              href="/forgot-password"
              className="font-semibold text-emerald-800 hover:text-emerald-600"
            >
              Forgot your password?
            </Link>
          </p>
        </div>
      </div>
    </main>
  )
}
