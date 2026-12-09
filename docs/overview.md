# Two-Page Contact Collection

A working demonstration built from your brief, not a mock-up. Everything shown here is live
and running.

## See it for yourself

**https://dgtvan.github.io/sample-contact-collection/**

The demonstration is online and ready. The first page is the request form. The summary page is
reached from the Staff sign in link at the bottom, and it arrives already filled in, so getting
there takes a single click with nothing to type or remember.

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

It is already deployed, so it can be handed over and running under your own name quickly.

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

## What happens next

Everything here is a placeholder: the services listed, the budget ranges, the wording and the
colours. Tell me what your business actually needs to collect and I will fit it to you.

## Screenshots

Addresses and phone numbers have been covered over in these pictures on purpose. The app itself
shows them in full.

### The request form

![The request form, filled in](images-print/form-desktop.png)

### On a phone

<img src="images-print/form-mobile.png" alt="The request form on a phone" width="300">

### Signing in

![The sign in screen, already filled in](images-print/sign-in.png)

### The summary page

![The summary page, listing recent requests](images-print/submissions.png)
