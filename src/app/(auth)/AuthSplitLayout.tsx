'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState, type ReactNode } from 'react'
import authShowcaseImg from '../../../public/images/auth-showcase.jpg'

export const authInputClassName =
  'w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-[#145a50] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#145a50]/15'

export const authPrimaryButtonClassName =
  'w-full rounded-xl bg-[#0c2e2a] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#145a50] disabled:cursor-not-allowed disabled:opacity-60'

interface AuthSplitLayoutProps {
  eyebrow: string
  headline: string
  subheadline: string
  title: string
  subtitle: string
  backHref?: string
  backLabel?: string
  children: ReactNode
}

export default function AuthSplitLayout({
  eyebrow,
  headline,
  subheadline,
  title,
  subtitle,
  backHref = '/',
  backLabel = 'Back to home',
  children,
}: AuthSplitLayoutProps) {
  return (
    <main className="grid min-h-screen w-full bg-white lg:grid-cols-2">
      {/* Left visual panel */}
      <section className="relative flex min-h-[240px] flex-col justify-between overflow-hidden bg-[#0a1d1a] p-7 sm:p-10 lg:min-h-screen lg:p-14">
        <Image
          src={authShowcaseImg}
          alt="Curated everyday tech essentials on a dark matte slate desk"
          fill
          priority
          placeholder="blur"
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#071614]/85 via-[#071614]/35 to-[#071614]/65"
        />

        <div className="relative z-10 max-w-md">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-lime-200">
            {eyebrow}
          </p>
          <h2 className="mt-4 text-2xl font-semibold leading-[1.18] tracking-tight text-white sm:text-3xl lg:text-[2rem]">
            {headline}
            <span className="block text-emerald-100/95">{subheadline}</span>
          </h2>
        </div>

        <div className="relative z-10 hidden items-center gap-3 text-xs font-medium text-emerald-100/75 lg:flex">
          <span className="h-1.5 w-1.5 rounded-full bg-lime-300" />
          <span>Thoughtful tech, crafted for everyday living</span>
        </div>
      </section>

      {/* Right clean form panel */}
      <section className="flex flex-col justify-center bg-white px-6 py-10 sm:px-12 lg:px-16">
        <div className="mx-auto w-full max-w-[400px]">
          <div className="mb-10 flex items-center justify-between gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-lg font-bold tracking-tight"
            >
              <span className="text-slate-950">Nova</span>
              <span className="text-[#145a50]">Market</span>
            </Link>

            <Link
              href={backHref}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
            >
              <span aria-hidden="true">←</span>
              <span>{backLabel}</span>
            </Link>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-[28px]">
            {title}
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">{subtitle}</p>

          <div className="mt-7">{children}</div>
        </div>
      </section>
    </main>
  )
}

interface PasswordFieldProps {
  id: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  autoComplete: string
  minLength?: number
}

export function PasswordField({
  id,
  value,
  onChange,
  placeholder = 'Enter your password',
  autoComplete,
  minLength,
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="relative">
      <input
        id={id}
        type={visible ? 'text' : 'password'}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className={`${authInputClassName} pr-14`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        minLength={minLength}
        required
      />
      <button
        type="button"
        onClick={() => setVisible((prev) => !prev)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        className="absolute right-3 top-1/2 -translate-y-1/2 rounded px-1.5 py-0.5 text-xs font-medium text-slate-500 transition hover:text-slate-800"
      >
        {visible ? 'Hide' : 'Show'}
      </button>
    </div>
  )
}
