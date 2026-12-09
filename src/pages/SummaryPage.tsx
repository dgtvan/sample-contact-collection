import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import type { Submission } from '../lib/types'

const dateTime = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' })
const dateOnly = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' })

export default function SummaryPage() {
  const [session, setSession] = useState<Session | null>(null)
  const [checkingSession, setCheckingSession] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setCheckingSession(false)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => listener.subscription.unsubscribe()
  }, [])

  if (checkingSession) {
    return (
      <main className="mx-auto flex min-h-full max-w-md items-center justify-center px-4">
        <p className="text-muted">Checking your sign in...</p>
      </main>
    )
  }

  return session ? <SubmissionList email={session.user.email ?? ''} /> : <SignIn />
}

function SignIn() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })
    if (signInError) {
      setError(
        signInError.message === 'Invalid login credentials'
          ? 'That email and password do not match an account. Check them and try again.'
          : signInError.message,
      )
    }
    setBusy(false)
  }

  return (
    <main className="mx-auto flex min-h-full max-w-md flex-col justify-center px-4 py-12 sm:px-6">
      <div className="rounded-xl border border-line bg-surface p-6 shadow-card sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-wider text-accent">Staff only</p>
        <h1 className="mt-2 font-display text-2xl text-ink">Sign in to see submissions</h1>
        <p className="mt-2 text-sm text-muted">
          Accounts are created by the site owner. There is no public sign up.
        </p>

        <form className="mt-6 flex flex-col gap-5" onSubmit={handleSubmit}>
          <div>
            <label className="field-label" htmlFor="signin-email">
              Email address
            </label>
            <input
              id="signin-email"
              className="field-input"
              type="email"
              inputMode="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="field-label" htmlFor="signin-password">
              Password
            </label>
            <input
              id="signin-password"
              className="field-input"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error ? (
            <p className="rounded-lg border border-danger/40 px-3.5 py-3 text-sm text-danger" role="alert">
              {error}
            </p>
          ) : null}

          <button className="btn-primary" type="submit" disabled={busy}>
            {busy ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </div>

      <Link className="mt-6 text-center text-sm font-medium text-muted hover:text-accent" to="/">
        Back to the request form
      </Link>
    </main>
  )
}

function SubmissionList({ email }: { email: string }) {
  const [rows, setRows] = useState<Submission[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [openId, setOpenId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setError(null)
    const { data, error: queryError } = await supabase
      .from('submissions')
      .select('id, created_at, full_name, email, phone, company, service_type, preferred_date, budget_range, notes')
      .order('created_at', { ascending: false })
      .limit(500)

    if (queryError) setError(queryError.message)
    else setRows(data as Submission[])
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="no-print mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-accent">Submissions</p>
          <h1 className="mt-1 font-display text-3xl text-ink">What people have sent</h1>
          <p className="mt-1 text-sm text-muted">Signed in as {email}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn-quiet" type="button" onClick={() => void load()}>
            Refresh
          </button>
          <button className="btn-quiet" type="button" onClick={() => window.print()}>
            Print
          </button>
          <button className="btn-quiet" type="button" onClick={() => void supabase.auth.signOut()}>
            Sign out
          </button>
        </div>
      </div>

      <aside
        className="mb-8 rounded-xl border border-caution/40 bg-caution-soft p-5"
        aria-labelledby="demo-notice"
      >
        <h2 id="demo-notice" className="font-display text-lg text-ink">
          This is a public demo site
        </h2>
        <p className="mt-2 max-w-prose text-sm leading-relaxed text-ink/90">
          Anyone on the internet can use the request form, and submissions appear here exactly as
          they were typed. Nothing is reviewed, moderated or verified before you see it, so treat
          every entry below as unchecked. If you come across something offensive or inappropriate,
          please let me know and I will remove it.
        </p>
      </aside>

      {error ? (
        <p className="rounded-lg border border-danger/40 px-4 py-3 text-sm text-danger" role="alert">
          Could not load submissions: {error}
        </p>
      ) : rows === null ? (
        <p className="text-muted">Loading submissions...</p>
      ) : rows.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line p-10 text-center">
          <p className="font-display text-xl text-ink">Nothing here yet</p>
          <p className="mt-1 text-sm text-muted">New requests show up at the top of this list.</p>
        </div>
      ) : (
        <>
          <p className="mb-3 text-sm text-muted">
            <span className="font-medium tabular-nums text-ink">{rows.length}</span>{' '}
            {rows.length === 1 ? 'submission' : 'submissions'}, newest first.
          </p>
          <ul className="flex flex-col gap-3">
            {rows.map((row) => (
              <SubmissionCard
                key={row.id}
                row={row}
                open={openId === row.id}
                onToggle={() => setOpenId(openId === row.id ? null : row.id)}
              />
            ))}
          </ul>
        </>
      )}
    </main>
  )
}

function SubmissionCard({
  row,
  open,
  onToggle,
}: {
  row: Submission
  open: boolean
  onToggle: () => void
}) {
  return (
    <li className="overflow-hidden rounded-xl border border-line bg-surface shadow-card">
      <button
        type="button"
        className="flex w-full flex-col gap-2 p-4 text-left sm:p-5"
        aria-expanded={open}
        onClick={onToggle}
      >
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-display text-lg text-ink">{row.full_name}</span>
          <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-medium text-accent">
            {row.service_type}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
          <span className="tabular-nums">{dateTime.format(new Date(row.created_at))}</span>
          <span aria-hidden="true">&middot;</span>
          <span className="break-all">{row.email}</span>
          {row.company ? (
            <>
              <span aria-hidden="true">&middot;</span>
              <span>{row.company}</span>
            </>
          ) : null}
        </div>
      </button>

      {open ? (
        <dl className="grid grid-cols-1 gap-x-6 gap-y-4 border-t border-line px-4 py-5 text-sm sm:grid-cols-2 sm:px-5">
          <Detail label="Phone" value={row.phone} />
          <Detail label="Business name" value={row.company} />
          <Detail
            label="Preferred start"
            value={row.preferred_date ? dateOnly.format(new Date(`${row.preferred_date}T00:00:00`)) : null}
          />
          <Detail label="Budget" value={row.budget_range} />
          <div className="sm:col-span-2">
            <Detail label="Notes" value={row.notes} />
          </div>
        </dl>
      ) : null}
    </li>
  )
}

function Detail({ label, value }: { label: string; value: string | null }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wider text-muted">{label}</dt>
      <dd className="mt-1 whitespace-pre-wrap break-words text-ink">
        {value?.trim() ? value : <span className="text-muted">Not given</span>}
      </dd>
    </div>
  )
}
