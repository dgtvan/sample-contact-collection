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

## What the free plan gives you

Everything runs at **$0 a month**. In practice the free limits are far larger than a small
business will ever reach:

| | How much it can handle |
| --- | --- |
| **Submissions stored** | About **1 million** before the database is full |
| **Submissions a month** | About **500,000** |
| **Visitors a month** | About **250,000** people opening the site |
| **Staff accounts** | Effectively unlimited (the limit is 50,000) |

To put that in perspective: a business receiving 20 enquiries a day would use about a tenth of
one percent of the monthly allowance, and would need well over a century to fill the database.

A separate limit sits in front of all of this on purpose. Each person can send at most **5
submissions per minute**, so nobody can flood the form or run the costs up.

### One thing to keep an eye on

The database provider pauses free projects after **seven days with no activity**, and waking one
up again has to be done by hand. The site handles this itself: a scheduled job checks in twice a
week, which is enough to keep the project running. Nothing for you to do unless you turn that job
off.

### Where the numbers come from

These are estimates based on the published free allowances: 500 MB of database storage, 500,000
server calls a month, 50,000 sign-in accounts, and 100 GB of website traffic. The submission
figures assume the short text each form produces; the visitor figure assumes a first-time visit
loading the whole site, so returning visitors cost far less.
