'use client'

import { useState } from 'react'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      const response = await fetch('/api/users/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.errors?.[0]?.message || 'Request failed')
      }

      setMessage('If the account exists, password reset instructions will be sent to your email.')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-[65vh] items-center justify-center bg-[#f6f7f5] px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">
          Account help
        </p>
        <h1 className="mb-2 mt-2 text-3xl font-semibold tracking-tight text-slate-950">
          Forgot your password?
        </h1>

        <p className="mb-6 text-slate-600">
          Enter your registered email address and we’ll send reset instructions if there’s an
          account associated with it.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            placeholder="Your email"
            autoComplete="email"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[#145a50] p-3 font-semibold text-white transition hover:bg-[#0c3934] disabled:opacity-60"
          >
            {loading ? 'Sending...' : 'Reset Password'}
          </button>

          {message && (
            <p role="status" className="text-sm text-slate-600">
              {message}
            </p>
          )}
        </form>
      </div>
    </main>
  )
}
