# Technical notes

Everything behind the app: how access is controlled, how the rate limit works, and how to set
up or deploy it. The [README](../README.md) covers what the app is.

## Pages

| Route | Who | What |
| ----- | --- | ---- |
| `/` | Anyone | The request form |
| `/#/summary` | Signed-in staff | Every submission, newest first |

Routing is hash-based (`HashRouter`) because GitHub Pages has no server-side rewrites.

## How access is controlled

| Who | Can submit | Can read submissions |
| --- | ---------- | -------------------- |
| Anyone on the internet | Yes, 5 per minute | No |
| Signed-in staff | Yes | Yes |

- **Reading** is blocked by Postgres row level security. The only `select` policy requires a
  signed-in user, so the publishable key returns nothing — even when the API is called directly,
  outside the app.
- **Writing** goes through the `submit-lead` edge function. The table has no `insert` policy at
  all, so the public API cannot write to it.
- **Sign up is turned off** in Supabase. Accounts are created by hand in the dashboard.

## Rate limit

The edge function hashes the caller's IP address with a secret salt, counts how many rows that
hash produced in the last 60 seconds, and returns `429` past 5. The address itself is never
stored. Because the check runs on the server, it cannot be bypassed from the browser.

People behind one shared connection (an office, a mobile network) share a limit. At 5 per minute
that should not affect real use, and the message asks them to wait a minute rather than failing
silently.

## Retention

An `after insert` trigger on `submissions` deletes everything beyond the 50 newest rows, so the
table cannot grow without bound and anything typed into the form ages out on its own. On a public
demo this doubles as spam control: a flood pushes itself off the end.

One consequence worth knowing: the rate limit counts rows inside the last 60 seconds, so rows
deleted by the trigger no longer count toward it. Reaching that state needs more than 50
submissions a minute across many addresses, which the per-address limit already makes hard.

A hidden honeypot field catches simple bots. When it is filled in, the function answers `200` and
writes nothing, so the bot gets no signal that it was caught.

## Setup

### 1. Supabase

1. Create a free project. Turn on **Enable RLS on new tables automatically**.
2. SQL Editor → run [`supabase/schema.sql`](../supabase/schema.sql).
3. Authentication → Sign In / Providers → **User Signups** → turn **Allow new users to sign up**
   off.
4. Authentication → Users → **Add user** → **Create new user** for each staff account, ticking
   **Auto Confirm User**. Paste the password rather than typing it.

### 2. Edge function

The simplest way is the dashboard: **Edge Functions → Deploy a new function → Via Editor**, named
`submit-lead`, pasting [`supabase/functions/submit-lead/index.ts`](../supabase/functions/submit-lead/index.ts).

Then **Project Settings → Edge Functions → Secrets** → add `IP_SALT` with a long random string.

With the CLI instead:

```bash
npm install -g supabase
supabase login
supabase link --project-ref <your-project-ref>
supabase secrets set IP_SALT="<a long random string>"
supabase functions deploy submit-lead
```

### 3. Run it locally

```bash
cp .env.example .env.local   # then fill in the two values
npm install
npm run dev
```

`VITE_SUPABASE_URL` is the project URL (`https://<ref>.supabase.co`), not the REST endpoint the
Data API page shows. Pasting the REST endpoint is handled, but the bare URL is what is meant.

Vite reads `.env.local` once at startup. After changing it, restart the dev server *and* hard
refresh the browser tab.

### 4. Deploy

**Settings → Pages → Source: GitHub Actions**, then **Settings → Secrets and variables →
Actions**:

**Variables**

| Name | Where to find it |
| ---- | ---------------- |
| `VITE_SUPABASE_URL` | Project Settings → Data API → Project URL |
| `VITE_SUPABASE_ANON_KEY` | Project Settings → API Keys → anon / publishable |
| `SUPABASE_PROJECT_REF` | the id in the dashboard URL, `.../project/<ref>/...` |

**Secrets**

| Name | Where to find it |
| ---- | ---------------- |
| `SUPABASE_ACCESS_TOKEN` | Supabase account settings → Access Tokens |

The two `VITE_` values are public — they end up in the built JavaScript, and row level security
is what protects the data. The access token is a real credential and belongs in Secrets.

`SUPABASE_PROJECT_REF` and `SUPABASE_ACCESS_TOKEN` are only needed for the edge-function
workflow. Skip them and deploy the function from the dashboard instead.

## What deploys automatically

| Change | On push to `main` |
| ------ | ----------------- |
| `src/`, `index.html`, build config | Published to Pages |
| `supabase/functions/**` | Redeployed, if the two repository settings above exist |
| `supabase/schema.sql` | Never — run it in the SQL Editor yourself |

### Keeping the database awake

Supabase pauses free projects after seven days without activity, and resuming one is manual.
[`keepalive.yml`](../.github/workflows/keepalive.yml) runs every Monday and Thursday and reads a
single row from `submissions`. That request goes through PostgREST to Postgres, so it counts as
real database activity; row level security makes the response an empty list, which is fine. It
retries three times before failing, so one bad night does not raise a false alarm.

It needs `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` — the same two repository variables the
site build uses. Run it by hand from the Actions tab to check it works.

## Local credentials

Staff passwords and the IP salt are in `ACCOUNTS.local.md`, which is gitignored and must stay off
GitHub.
