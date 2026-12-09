import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!url || !anonKey) {
  throw new Error(
    'Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. Copy .env.example to .env.local and fill both in.',
  )
}

/**
 * The dashboard shows the REST endpoint as `<project>.supabase.co/rest/v1/`, which is
 * easy to paste in whole. The client appends its own paths, so trim anything after the
 * project host.
 */
const projectUrl = url.trim().replace(/\/+$/, '').replace(/\/rest\/v1$/, '')

/**
 * Both values are public by design. Reading submissions is blocked by row level
 * security, and writing goes through the submit-lead edge function.
 */
export const supabase = createClient(projectUrl, anonKey)

export const SUBMIT_ENDPOINT = `${projectUrl}/functions/v1/submit-lead`
export const SUPABASE_ANON_KEY = anonKey
