'use client'

import { useState } from 'react'
import Link from 'next/link'
import AuthSplitLayout, {
  authInputClassName,
  authPrimaryButtonClassName,
} from '../AuthSplitLayout'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setMessage('')
    setIsError(false)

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
      setIsError(true)
      setMessage(error instanceof Error ? error.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthSplitLayout
      eyebrow="Nova Market Account"
      headline="Back in seconds."
      subheadline="Secure access to your orders and picks."
      title="Forgot password"
      subtitle="Enter your email and we'll send reset instructions if an account matches."
      backHref="/login"
      backLabel="Back to sign in"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="forgot-email" className="mb-1.5 block text-xs font-semibold text-slate-800">
            Email address
          </label>
          <input
            id="forgot-email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            className={authInputClassName}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        {message && (
          <p
            role={isError ? 'alert' : 'status'}
            className={`rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
              isError
                ? 'border-rose-200 bg-rose-50 text-rose-700'
                : 'border-emerald-200 bg-emerald-50 text-emerald-800'
            }`}
          >
            {message}
          </p>
        )}

        <button type="submit" disabled={loading} className={authPrimaryButtonClassName}>
          {loading ? 'Sending...' : 'Send reset link'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        Remembered your password?{' '}
        <Link
          href="/login"
          className="font-semibold text-slate-900 underline decoration-slate-300 underline-offset-4 transition hover:text-[#145a50] hover:decoration-[#145a50]"
        >
          Sign in
        </Link>
      </p>
    </AuthSplitLayout>
  )
}
