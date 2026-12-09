# Sample Contact Collection

A two-page web app for a small business. Page one collects contact and service details from the
public; page two shows everything that has been sent, to signed-in staff only.

## Website

**https://dgtvan.github.io/sample-contact-collection/**

The submissions page is at [`/#/summary`](https://dgtvan.github.io/sample-contact-collection/#/summary).

## Try it

Sign in to the submissions page with:

| | |
| --- | --- |
| **Account** | `sample1@mail.com` |
| **Password** | `123456` |

This is a demonstration site, not a real business. The sign in above is public, so anything
submitted through the form can be read by anyone — **please do not enter real contact details**.
Only the 50 most recent submissions are kept; older ones are deleted automatically. There is no
public sign up, so nobody can create further accounts.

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

## Screenshots

### The request form

![The request form, filled in](docs/images/form-desktop.png)

### On a phone

<img src="docs/images/form-mobile.png" alt="The request form on a phone" width="320">

### Signing in

![The sign in screen for the submissions page](docs/images/sign-in.png)

### The submissions page

![The submissions page, listing recent requests](docs/images/submissions.png)
