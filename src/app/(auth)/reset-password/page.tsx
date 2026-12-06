'use client'

import { Suspense, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import AuthSplitLayout, { authPrimaryButtonClassName, PasswordField } from '../AuthSplitLayout'

function ResetPasswordForm() {
  const searchParams = useSearchParams()
  const router = useRouter()

  const token = searchParams.get('token')

  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    if (!token) {
      setIsError(true)
      setMessage('Invalid or missing reset token.')
      return
    }

    setLoading(true)
    setMessage('')
    setIsError(false)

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

      setMessage('Password changed successfully! Redirecting to sign in...')
      setTimeout(() => router.push('/login'), 1500)
    } catch (error) {
      setIsError(true)
      setMessage(error instanceof Error ? error.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthSplitLayout
      eyebrow="Account security"
      headline="Set a fresh password."
      subheadline="Keep your Nova Market account protected."
      title="Reset password"
      subtitle="Choose a new password with at least 8 characters."
      backHref="/login"
      backLabel="Back to sign in"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="reset-password"
            className="mb-1.5 block text-xs font-semibold text-slate-800"
          >
            New password
          </label>
          <PasswordField
            id="reset-password"
            value={password}
            onChange={setPassword}
            placeholder="Minimum 8 characters"
            autoComplete="new-password"
            minLength={8}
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

        <button type="submit" disabled={loading || !token} className={authPrimaryButtonClassName}>
          {loading ? 'Updating...' : 'Update password'}
        </button>
      </form>
    </AuthSplitLayout>
  )
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <ResetPasswordForm />
    </Suspense>
  )
}
