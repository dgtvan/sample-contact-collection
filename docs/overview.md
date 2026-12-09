# Two-Page Contact Collection

A working demonstration built from your brief, not a mock-up. Everything shown here is live
and running.

## What it does

**Page one — the request form.** A short form that asks for a name, an address to reply to, an
optional phone number, which service the customer is interested in, and a rough budget. It is
built for phones first: one column, large touch targets, and the right keyboard for each field.

**Page two — the summary.** A list of everything that has come in, newest first. Tap any entry to
see the full detail. There is a print button for keeping a paper copy. This page is private: a
visitor must sign in, and only accounts you create can get in. There is no public sign up, so
nobody can let themselves in.

## What is already handled

**Spam.** Each visitor can send at most five requests a minute. Anything beyond that is politely
asked to wait. A hidden trap field catches automated bots without bothering real people.

**Privacy.** Customer details are stored in a proper database rather than emailed around, and only
signed-in staff can read them. The demonstration keeps only the fifty most recent entries and
deletes older ones by itself.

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

## Seeing it for yourself

The demonstration is online and ready. I can send you the address as soon as we are able to
exchange messages. The sign-in screen arrives already filled in, so getting to the summary page
takes a single click, with nothing to type or remember.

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
