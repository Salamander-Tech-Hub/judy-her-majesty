import { Link } from '@tanstack/react-router'
import { useState } from 'react'

import type { ReactNode } from 'react'
import type { SessionUser } from '../lib/types'
import { setDevEmail } from '../server/auth'

export function Shell({
  user,
  children,
}: {
  user: SessionUser
  children: ReactNode
}) {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-stone-200 bg-[#f6f3ee]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/" className="flex min-w-0 items-center gap-3">
            <img
              src="/judy.png"
              alt=""
              className="h-10 w-10 shrink-0 rounded-lg object-cover"
            />
            <span className="min-w-0">
              <span className="block truncate text-lg font-semibold tracking-tight">
                Judy, Her Majesty
              </span>
              <span className="block truncate text-xs text-stone-500">
                {user.email}
              </span>
            </span>
          </Link>
          <nav className="flex shrink-0 items-center gap-4 text-sm">
            <Link to="/guide" className="text-stone-600 hover:text-stone-900">
              Guide
            </Link>
            <Link
              to="/dashboard"
              className="text-stone-600 hover:text-stone-900"
            >
              Dashboard
            </Link>
            <a
              href="/cdn-cgi/access/logout"
              className="text-stone-600 hover:text-stone-900"
            >
              Log out
            </a>
          </nav>
        </div>
        {user.dev ? <DevEmail email={user.email} /> : null}
      </header>
      {user.linkedInvitations > 0 ? (
        <p className="bg-amber-100 px-4 py-2 text-center text-sm text-amber-950">
          Linked to {user.linkedInvitations} adjudication invitation
          {user.linkedInvitations === 1 ? '' : 's'}.
        </p>
      ) : null}
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </div>
  )
}

function DevEmail({ email }: { email: string }) {
  const [value, setValue] = useState(email)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  return (
    <form
      className="border-t border-dashed border-amber-300 bg-amber-50 px-4 py-2"
      onSubmit={(event) => {
        event.preventDefault()
        setPending(true)
        setError('')
        void setDevEmail({ data: { email: value } })
          .then(() => {
            window.location.reload()
          })
          .catch((caught: unknown) => {
            setError(
              caught instanceof Error
                ? caught.message
                : 'Could not switch email',
            )
            setPending(false)
          })
      }}
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 text-sm">
        <span className="text-amber-950">Local email</span>
        <input
          value={value}
          onChange={(event) => setValue(event.target.value)}
          className="min-w-0 flex-1 rounded-md border border-amber-300 bg-white px-2 py-1"
          aria-label="Local email"
        />
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-stone-900 px-3 py-1 text-white disabled:opacity-50"
        >
          {pending ? 'Switching…' : 'Use this email'}
        </button>
        {error ? <span className="text-red-700">{error}</span> : null}
      </div>
    </form>
  )
}

export function PageTitle({
  title,
  description,
  action,
}: {
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
        {description ? (
          <p className="mt-1 text-stone-600">{description}</p>
        ) : null}
      </div>
      {action}
    </div>
  )
}

export function Notice({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
      {children}
    </p>
  )
}
