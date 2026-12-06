'use client'

import { Suspense, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import AuthSplitLayout, {
  authInputClassName,
  authPrimaryButtonClassName,
  PasswordField,
} from '../AuthSplitLayout'

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirectTo = searchParams.get('redirect')
  const justRegistered = searchParams.get('registered') === '1'
  const registerHref = redirectTo === '/checkout' ? '/register?redirect=%2Fcheckout' : '/register'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError('')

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
        throw new Error(result.errors?.[0]?.message || 'Invalid email or password')
      }

      router.push(redirectTo === '/checkout' ? redirectTo : '/shop')
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthSplitLayout
      eyebrow="Welcome back to Nova Market"
      headline="Thoughtful tech. Everyday joy."
      subheadline="Picked for how you live."
      title="Sign in"
      subtitle="Good to see you again."
    >
      <form onSubmit={handleLogin} className="space-y-4">
        <div>
          <label htmlFor="login-email" className="mb-1.5 block text-xs font-semibold text-slate-800">
            Email address
          </label>
          <input
            id="login-email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            className={authInputClassName}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label htmlFor="login-password" className="text-xs font-semibold text-slate-800">
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-semibold text-[#145a50] transition hover:text-[#0c3934]"
            >
              Forgot password?
            </Link>
          </div>
          <PasswordField
            id="login-password"
            value={password}
            onChange={setPassword}
            autoComplete="current-password"
          />
        </div>

        {justRegistered && !error && (
          <p
            role="status"
            className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800"
          >
            Account created successfully. Please sign in to continue.
          </p>
        )}

        {error && (
          <p
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
          >
            {error}
          </p>
        )}

        <button type="submit" disabled={loading} className={authPrimaryButtonClassName}>
          {loading ? 'Signing in...' : 'Sign in'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        Don&apos;t have an account?{' '}
        <Link
          href={registerHref}
          className="font-semibold text-slate-900 underline decoration-slate-300 underline-offset-4 transition hover:text-[#145a50] hover:decoration-[#145a50]"
        >
          Sign up
        </Link>
      </p>
    </AuthSplitLayout>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <LoginForm />
    </Suspense>
  )
}
