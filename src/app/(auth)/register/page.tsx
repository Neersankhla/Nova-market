'use client'

import { Suspense, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import AuthSplitLayout, {
  authInputClassName,
  authPrimaryButtonClassName,
  PasswordField,
} from '../AuthSplitLayout'

function RegisterForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirectTo = searchParams.get('redirect')
  const loginHref = redirectTo === '/checkout' ? '/login?redirect=%2Fcheckout' : '/login'

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleRegister(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError('')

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

      const target =
        redirectTo === '/checkout'
          ? '/login?redirect=%2Fcheckout&registered=1'
          : '/login?registered=1'
      router.push(target)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthSplitLayout
      eyebrow="Join Nova Market"
      headline="Everything you need."
      subheadline="Curated for your daily setup."
      title="Create account"
      subtitle="A better everyday starts with a few details."
    >
      <form onSubmit={handleRegister} className="space-y-4">
        <div>
          <label
            htmlFor="register-name"
            className="mb-1.5 block text-xs font-semibold text-slate-800"
          >
            Full name
          </label>
          <input
            id="register-name"
            type="text"
            placeholder="Neer Patel"
            autoComplete="name"
            className={authInputClassName}
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div>
          <label
            htmlFor="register-email"
            className="mb-1.5 block text-xs font-semibold text-slate-800"
          >
            Email address
          </label>
          <input
            id="register-email"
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
          <label
            htmlFor="register-password"
            className="mb-1.5 block text-xs font-semibold text-slate-800"
          >
            Password
          </label>
          <PasswordField
            id="register-password"
            value={password}
            onChange={setPassword}
            placeholder="Minimum 8 characters"
            autoComplete="new-password"
            minLength={8}
          />
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
          >
            {error}
          </p>
        )}

        <button type="submit" disabled={loading} className={authPrimaryButtonClassName}>
          {loading ? 'Creating account...' : 'Create account'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        Already have an account?{' '}
        <Link
          href={loginHref}
          className="font-semibold text-slate-900 underline decoration-slate-300 underline-offset-4 transition hover:text-[#145a50] hover:decoration-[#145a50]"
        >
          Sign in
        </Link>
      </p>
    </AuthSplitLayout>
  )
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <RegisterForm />
    </Suspense>
  )
}
