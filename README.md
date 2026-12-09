# Sample Contact Collection

A two-page web app for a small business. Page one collects contact and service details from the
public; page two shows everything that has been sent, to signed-in staff only.

## Website

**https://dgtvan.github.io/sample-contact-collection/**

The submissions page is at [`/#/summary`](https://dgtvan.github.io/sample-contact-collection/#/summary).
There is no public sign up — accounts are created by the site owner.

## Tech stack

| Layer | Used |
| ----- | ---- |
| Front end | React 18, TypeScript, Vite |
| Styling | Tailwind CSS |
| Routing | React Router (hash based) |
| Database | Supabase Postgres, with row level security |
| Sign in | Supabase Auth, email and password |
| Server code | One Supabase edge function (Deno) for submissions and rate limiting |
| Hosting | GitHub Pages |
| CI | GitHub Actions |

Setup, deployment and how access is controlled are in [docs/technical.md](docs/technical.md).

## Free tier usage

The whole thing runs at **$0**, well inside the free allowances.

| Service | Free allowance | What this app uses |
| ------- | -------------- | ------------------ |
| Supabase database | 500 MB | A single table of short text rows |
| Supabase Auth | 50,000 monthly active users | A handful of staff accounts |
| Supabase edge functions | 500,000 calls a month | One call per submission |
| GitHub Pages | 1 GB site, 100 GB bandwidth a month | A ~300 KB static site |
| GitHub Actions | 2,000 minutes a month, free for public repos | About a minute per deploy |

One catch worth knowing: Supabase pauses free projects after seven days without activity, and
resuming is manual. A scheduled workflow pings the database twice a week, which keeps the project
awake on its own.
