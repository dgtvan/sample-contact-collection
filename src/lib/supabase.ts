import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!url || !anonKey) {
  throw new Error(
    'Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. Copy .env.example to .env.local and fill both in.',
  )
}

/**
 * Both values are public by design. Reading submissions is blocked by row level
 * security, and writing goes through the submit-lead edge function.
 */
export const supabase = createClient(url, anonKey)

export const SUBMIT_ENDPOINT = `${url}/functions/v1/submit-lead`
export const SUPABASE_ANON_KEY = anonKey
