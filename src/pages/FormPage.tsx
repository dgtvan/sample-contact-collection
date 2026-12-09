import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import Field from '../components/Field'
import Fieldset from '../components/Fieldset'
import { SUBMIT_ENDPOINT, SUPABASE_ANON_KEY } from '../lib/supabase'
import { BUDGET_RANGES, SERVICE_TYPES, emptyDraft, type LeadDraft } from '../lib/types'

type Errors = Partial<Record<keyof LeadDraft, string>>

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function validate(draft: LeadDraft): Errors {
  const errors: Errors = {}
  if (!draft.full_name.trim()) errors.full_name = 'Please tell us your name.'
  if (!draft.email.trim()) errors.email = 'Please add an email address so we can reply.'
  else if (!EMAIL_PATTERN.test(draft.email.trim()))
    errors.email = 'That email address looks incomplete. Check it and try again.'
  if (draft.phone.trim() && draft.phone.replace(/\D/g, '').length < 7)
    errors.phone = 'That phone number looks too short.'
  if (!draft.service_type) errors.service_type = 'Pick the service you are interested in.'
  if (draft.notes.length > 2000) errors.notes = 'Please keep this under 2000 characters.'
  return errors
}

export default function FormPage() {
  const [draft, setDraft] = useState<LeadDraft>(emptyDraft)
  const [errors, setErrors] = useState<Errors>({})
  const [sending, setSending] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  function set<K extends keyof LeadDraft>(key: K, value: LeadDraft[K]) {
    setDraft((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)

    const found = validate(draft)
    if (Object.keys(found).length > 0) {
      setErrors(found)
      document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
      return
    }

    setSending(true)
    try {
      const response = await fetch(SUBMIT_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify(draft),
      })

      if (response.status === 429) {
        setFormError(
          'Thanks for your patience! A few requests have just come in from your internet connection, ' +
            'so we have paused new ones for a moment. Please wait about a minute and send this again. ' +
            'Nothing you typed has been lost.',
        )
        return
      }

      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as { message?: string } | null
        setFormError(
          body?.message ??
            'We could not send your request just now. Please check your internet connection and try again.',
        )
        return
      }

      setDone(true)
      window.scrollTo({ top: 0 })
    } catch {
      setFormError(
        'We could not reach our server. Please check your internet connection and try again.',
      )
    } finally {
      setSending(false)
    }
  }

  if (done) {
    return (
      <main className="mx-auto flex min-h-full max-w-xl flex-col justify-center px-4 py-16 sm:px-6">
        <div className="rounded-xl border border-line bg-surface p-7 shadow-card">
          <p className="text-sm font-semibold uppercase tracking-wider text-accent">Received</p>
          <h1 className="mt-2 font-display text-3xl text-ink">Thank you, {draft.full_name}.</h1>
          <p className="mt-3 max-w-prose text-muted">
            Your request is with us. We will reply to{' '}
            <span className="font-medium text-ink">{draft.email}</span>, usually within one business
            day.
          </p>
          <button
            type="button"
            className="btn-quiet mt-6"
            onClick={() => {
              setDraft(emptyDraft)
              setDone(false)
            }}
          >
            Send another request
          </button>
        </div>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-16">
      <header className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-wider text-accent">
          Tell us what you need
        </p>
        <h1 className="mt-2 font-display text-3xl leading-tight text-ink sm:text-4xl">
          Request a quote
        </h1>
        <p className="mt-3 max-w-prose text-muted">
          Takes about two minutes. Fill in what you know and leave the rest blank. We will come back
          to you by email, usually within one business day.
        </p>
      </header>

      <form className="flex flex-col gap-6" noValidate onSubmit={handleSubmit}>
        <Fieldset
          step="Step 1 of 2"
          title="How we reach you"
          description="We only use these details to answer your request."
        >
          <Field id="full_name" label="Your name" error={errors.full_name}>
            <input
              id="full_name"
              className="field-input"
              type="text"
              autoComplete="name"
              value={draft.full_name}
              aria-invalid={Boolean(errors.full_name)}
              aria-describedby={errors.full_name ? 'full_name-error' : undefined}
              onChange={(e) => set('full_name', e.target.value)}
            />
          </Field>

          <Field id="email" label="Email address" error={errors.email}>
            <input
              id="email"
              className="field-input"
              type="email"
              inputMode="email"
              autoComplete="email"
              value={draft.email}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'email-error' : undefined}
              onChange={(e) => set('email', e.target.value)}
            />
          </Field>

          <Field
            id="phone"
            label="Phone number"
            optional
            hint="Only if you would rather we called."
            error={errors.phone}
          >
            <input
              id="phone"
              className="field-input"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={draft.phone}
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? 'phone-error' : 'phone-hint'}
              onChange={(e) => set('phone', e.target.value)}
            />
          </Field>

          <Field id="company" label="Business name" optional>
            <input
              id="company"
              className="field-input"
              type="text"
              autoComplete="organization"
              value={draft.company}
              onChange={(e) => set('company', e.target.value)}
            />
          </Field>
        </Fieldset>

        <Fieldset
          step="Step 2 of 2"
          title="What you are after"
          description="A rough idea is enough. We will confirm the detail with you."
        >
          <Field id="service_type" label="Service" error={errors.service_type}>
            <select
              id="service_type"
              className="field-input"
              value={draft.service_type}
              aria-invalid={Boolean(errors.service_type)}
              aria-describedby={errors.service_type ? 'service_type-error' : undefined}
              onChange={(e) => set('service_type', e.target.value)}
            >
              <option value="">Choose a service</option>
              {SERVICE_TYPES.map((service) => (
                <option key={service} value={service}>
                  {service}
                </option>
              ))}
            </select>
          </Field>

          <Field
            id="preferred_date"
            label="Preferred start date"
            optional
            hint="Leave blank if you are flexible."
          >
            <input
              id="preferred_date"
              className="field-input"
              type="date"
              value={draft.preferred_date}
              aria-describedby="preferred_date-hint"
              onChange={(e) => set('preferred_date', e.target.value)}
            />
          </Field>

          <Field id="budget_range" label="Budget" optional>
            <select
              id="budget_range"
              className="field-input"
              value={draft.budget_range}
              onChange={(e) => set('budget_range', e.target.value)}
            >
              <option value="">Prefer not to say</option>
              {BUDGET_RANGES.map((range) => (
                <option key={range} value={range}>
                  {range}
                </option>
              ))}
            </select>
          </Field>

          <Field
            id="notes"
            label="Anything else"
            optional
            hint={`${draft.notes.length} of 2000 characters`}
            error={errors.notes}
          >
            <textarea
              id="notes"
              className="field-input min-h-32 resize-y"
              rows={5}
              maxLength={2000}
              value={draft.notes}
              aria-invalid={Boolean(errors.notes)}
              aria-describedby={errors.notes ? 'notes-error' : 'notes-hint'}
              onChange={(e) => set('notes', e.target.value)}
            />
          </Field>
        </Fieldset>

        {/* Honeypot. Hidden from people, tempting to bots. */}
        <div className="absolute left-[-9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
          <label htmlFor="website">Website</label>
          <input
            id="website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={draft.website}
            onChange={(e) => set('website', e.target.value)}
          />
        </div>

        {formError ? (
          <div
            className="rounded-lg border border-caution/40 bg-caution-soft px-4 py-3.5 text-sm text-ink"
            role="alert"
          >
            {formError}
          </div>
        ) : null}

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <button className="btn-primary" type="submit" disabled={sending}>
            {sending ? 'Sending...' : 'Send request'}
          </button>
          <Link className="text-sm font-medium text-muted hover:text-accent" to="/summary">
            Staff sign in
          </Link>
        </div>
      </form>
    </main>
  )
}
