import type { ReactNode } from 'react'

interface FieldsetProps {
  step: string
  title: string
  description: string
  children: ReactNode
}

export default function Fieldset({ step, title, description, children }: FieldsetProps) {
  return (
    <fieldset className="rounded-xl border border-line bg-surface p-5 shadow-card sm:p-7">
      <legend className="px-2 text-sm font-semibold uppercase tracking-wider text-accent">
        {step}
      </legend>
      <h2 className="font-display text-xl text-ink sm:text-2xl">{title}</h2>
      <p className="mt-1 max-w-prose text-sm text-muted">{description}</p>
      <div className="mt-6 flex flex-col gap-5">{children}</div>
    </fieldset>
  )
}
