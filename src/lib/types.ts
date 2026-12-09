export const SERVICE_TYPES = [
  'Website design',
  'Website maintenance',
  'Branding and logo',
  'Social media management',
  'Search engine optimisation',
  'Something else',
] as const

export const BUDGET_RANGES = [
  'Under $1,000',
  '$1,000 - $5,000',
  '$5,000 - $10,000',
  'Over $10,000',
  'Not sure yet',
] as const

/** What the form sends to the submit-lead edge function. */
export interface LeadDraft {
  full_name: string
  email: string
  phone: string
  company: string
  service_type: string
  preferred_date: string
  budget_range: string
  notes: string
  /** Hidden honeypot. Real people leave it empty. */
  website: string
}

/** A row of public.submissions, as page 2 reads it. */
export interface Submission {
  id: string
  created_at: string
  full_name: string
  email: string
  phone: string | null
  company: string | null
  service_type: string
  preferred_date: string | null
  budget_range: string | null
  notes: string | null
}

export const emptyDraft: LeadDraft = {
  full_name: '',
  email: '',
  phone: '',
  company: '',
  service_type: '',
  preferred_date: '',
  budget_range: '',
  notes: '',
  website: '',
}
