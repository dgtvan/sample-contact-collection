// Edge function: the only way a row reaches public.submissions.
//
// Deploy with:  supabase functions deploy submit-lead --no-verify-jwt
// Secret:       supabase secrets set IP_SALT="<a long random string>"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4'

const MAX_PER_WINDOW = 5
const WINDOW_SECONDS = 60
const ALLOWED_SERVICES = [
  'Website design',
  'Website maintenance',
  'Branding and logo',
  'Social media management',
  'Search engine optimisation',
  'Something else',
]
const ALLOWED_BUDGETS = [
  'Under $1,000',
  '$1,000 - $5,000',
  '$5,000 - $10,000',
  'Over $10,000',
  'Not sure yet',
  '',
]

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

function reply(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

/** First address in x-forwarded-for is the real client; Supabase sets this header itself. */
function clientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) return forwarded.split(',')[0].trim()
  return request.headers.get('x-real-ip') ?? 'unknown'
}

async function hashIp(ip: string, salt: string): Promise<string> {
  const bytes = new TextEncoder().encode(`${salt}:${ip}`)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

function clean(value: unknown, max: number): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (request.method !== 'POST') return reply(405, { message: 'Method not allowed.' })

  let payload: Record<string, unknown>
  try {
    payload = await request.json()
  } catch {
    return reply(400, { message: 'We could not read that request. Please try again.' })
  }

  // Honeypot: a real person never fills this in. Answer as if it worked, so bots
  // get no signal, but write nothing.
  if (clean(payload.website, 200) !== '') return reply(200, { ok: true })

  const row = {
    full_name: clean(payload.full_name, 120),
    email: clean(payload.email, 200).toLowerCase(),
    phone: clean(payload.phone, 40) || null,
    company: clean(payload.company, 160) || null,
    service_type: clean(payload.service_type, 60),
    preferred_date: clean(payload.preferred_date, 10) || null,
    budget_range: clean(payload.budget_range, 40) || null,
    notes: clean(payload.notes, 2000) || null,
  }

  if (!row.full_name) return reply(400, { message: 'Please tell us your name.' })
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(row.email))
    return reply(400, { message: 'That email address looks incomplete. Check it and try again.' })
  if (!ALLOWED_SERVICES.includes(row.service_type))
    return reply(400, { message: 'Pick the service you are interested in.' })
  if (!ALLOWED_BUDGETS.includes(row.budget_range ?? ''))
    return reply(400, { message: 'Pick a budget from the list, or leave it blank.' })
  if (row.preferred_date && !/^\d{4}-\d{2}-\d{2}$/.test(row.preferred_date))
    return reply(400, { message: 'That start date is not a real date.' })

  const admin = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    { auth: { persistSession: false } },
  )

  const ipHash = await hashIp(clientIp(request), Deno.env.get('IP_SALT') ?? 'unsalted')
  const since = new Date(Date.now() - WINDOW_SECONDS * 1000).toISOString()

  const { count, error: countError } = await admin
    .from('submissions')
    .select('id', { count: 'exact', head: true })
    .eq('ip_hash', ipHash)
    .gte('created_at', since)

  if (countError) return reply(500, { message: 'Something went wrong on our side. Please try again.' })

  if ((count ?? 0) >= MAX_PER_WINDOW) {
    return reply(429, {
      message:
        'Thanks for your patience! A few requests have just come in from your internet connection, ' +
        'so we have paused new ones for a moment. Please wait about a minute and send this again.',
      retry_after_seconds: WINDOW_SECONDS,
    })
  }

  const { error: insertError } = await admin.from('submissions').insert({ ...row, ip_hash: ipHash })
  if (insertError) return reply(500, { message: 'We could not save your request. Please try again.' })

  return reply(200, { ok: true })
})
