'use client'

import { useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Suspense } from 'react'

function ResetPasswordForm() {
  const searchParams = useSearchParams()
  const router = useRouter()

  const token = searchParams.get('token')

  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    if (!token) {
      setMessage('Invalid or missing reset token.')
      return
    }

    setLoading(true)
    setMessage('')

    try {
      const response = await fetch('/api/users/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token, password }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.errors?.[0]?.message || 'Password reset failed')
      }

      setMessage('Password changed successfully!')

      setTimeout(() => router.push('/login'), 1500)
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
          Account security
        </p>
        <h1 className="mb-6 mt-2 text-3xl font-semibold tracking-tight text-slate-950">
          Choose a new password
        </h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="password"
            placeholder="Enter new password"
            autoComplete="new-password"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={8}
            required
          />

          <button
            type="submit"
            disabled={loading || !token}
            className="w-full rounded-full bg-[#145a50] p-3 font-semibold text-white transition hover:bg-[#0c3934] disabled:opacity-60"
          >
            {loading ? 'Updating...' : 'Change Password'}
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

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<p className="p-8">Loading...</p>}>
      <ResetPasswordForm />
    </Suspense>
  )
}
