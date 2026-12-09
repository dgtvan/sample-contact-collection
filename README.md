# Sample Contact Collection

A two-page web app for a small business.

1. **Request form** (`/`) — public. Collects contact and service details.
2. **Submissions** (`/#/summary`) — staff only. Shows everything that has been sent.

Built with Vite, React, TypeScript and Tailwind. Data lives in Supabase. Hosted free on
GitHub Pages.

## How access is controlled

| Who | Can submit | Can read submissions |
| --- | ---------- | -------------------- |
| Anyone on the internet | Yes, 5 per minute | No |
| Signed-in staff | Yes | Yes |

- **Reading** is blocked by Postgres row level security. The only `select` policy requires a
  signed-in user, so the public anon key returns nothing — even if someone calls the API directly.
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

## Setup

### 1. Supabase

1. Create a free project. Turn on **Enable RLS on new tables automatically**.
2. SQL Editor → run [`supabase/schema.sql`](supabase/schema.sql).
3. Authentication → Sign In / Providers → Email → turn **Allow new users to sign up** off.
4. Authentication → Users → add each staff account, ticking **Auto Confirm User**.

### 2. Edge function

```bash
npm install -g supabase
supabase login
supabase link --project-ref <your-project-ref>
supabase secrets set IP_SALT="<a long random string>"
supabase functions deploy submit-lead --no-verify-jwt
```

`--no-verify-jwt` is needed because the form is used by people who are not signed in. The
function does its own validation and rate limiting.

After this first manual deploy, the
[Deploy edge functions](.github/workflows/deploy-functions.yml) workflow takes over: any push to
`main` that touches `supabase/functions/` redeploys the function. It needs two repository
settings, listed under [Deploy](#4-deploy).

`IP_SALT` stays out of CI on purpose. Set it once with `supabase secrets set`; it lives in the
Supabase project, not in the repository.

### 3. Run it locally

```bash
cp .env.example .env.local   # then fill in the two values
npm install
npm run dev
```

### 4. Deploy

In the repository: **Settings → Pages → Source: GitHub Actions**, then
**Settings → Secrets and variables → Actions** and add:

**Variables**

| Name | Where to find it |
| ---- | ---------------- |
| `VITE_SUPABASE_URL` | Project Settings → Data API → Project URL |
| `VITE_SUPABASE_ANON_KEY` | Project Settings → API Keys → anon / public |
| `SUPABASE_PROJECT_REF` | the id in your dashboard URL, `.../project/<ref>/...` |

**Secrets**

| Name | Where to find it |
| ---- | ---------------- |
| `SUPABASE_ACCESS_TOKEN` | Supabase account settings → Access Tokens → Generate new token |

The first two variables are public values that end up in the built JavaScript; row level
security is what protects the data. The access token is a real credential — it can change
anything in your Supabase account, so it goes in Secrets.

Push to `main` and the workflows build the site and, when `supabase/functions/` changed,
redeploy the edge function.

A third workflow pings the Data API twice a week, so the free Supabase project never pauses for
inactivity.

`supabase/schema.sql` is the one thing with no automation: run it in the SQL Editor yourself when
it changes.

## Local credentials

Account passwords and the IP salt are in `ACCOUNTS.local.md`, which is gitignored and must stay
off GitHub.
