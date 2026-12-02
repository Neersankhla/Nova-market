'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function RegisterPage() {
  const router = useRouter()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleRegister(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          email,
          password,
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.errors?.[0]?.message || 'Registration failed')
      }

      alert('Account created successfully!')
      const redirectTo = new URLSearchParams(window.location.search).get('redirect')
      router.push(redirectTo === '/checkout' ? '/login?redirect=%2Fcheckout' : '/login')
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-[65vh] items-center justify-center bg-[#f6f7f5] px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">
          Become a member
        </p>
        <h1 className="mb-2 mt-2 text-3xl font-semibold tracking-tight text-slate-950">
          Create your account
        </h1>
        <p className="mb-6 text-sm text-slate-500">A better everyday starts with a few details.</p>

        <form onSubmit={handleRegister} className="space-y-4">
          <input
            placeholder="Full Name"
            autoComplete="name"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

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
            autoComplete="new-password"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={8}
            required
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[#145a50] p-3 font-semibold text-white transition hover:bg-[#0c3934] disabled:opacity-60"
          >
            {loading ? 'Creating Account...' : 'Register'}
          </button>
        </form>

        <p className="mt-4 text-sm">
          Already have an account?{' '}
          <Link
            href="/login"
            onClick={(event) => {
              if (new URLSearchParams(window.location.search).get('redirect') === '/checkout') {
                event.preventDefault()
                router.push('/login?redirect=%2Fcheckout')
              }
            }}
            className="font-semibold text-emerald-800 hover:text-emerald-600"
          >
            Log in
          </Link>
        </p>
      </div>
    </main>
  )
}
