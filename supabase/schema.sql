-- Run this once in the Supabase dashboard: SQL Editor -> New query -> Run.

create table if not exists public.submissions (
  id             uuid primary key default gen_random_uuid(),
  created_at     timestamptz not null default now(),
  full_name      text        not null,
  email          text        not null,
  phone          text,
  service_type   text        not null,
  budget_range   text,
  -- Salted SHA-256 of the submitter's IP. Used only to count recent submissions
  -- for the rate limit; the address itself is never stored.
  ip_hash        text
);

create index if not exists submissions_created_at_idx on public.submissions (created_at desc);
create index if not exists submissions_rate_limit_idx on public.submissions (ip_hash, created_at desc);

alter table public.submissions enable row level security;

-- Keep only the 50 most recent submissions. This is a public demo: the cap keeps the
-- table small, bounds how long anything typed into the form stays around, and means spam
-- ages out on its own.
create or replace function public.keep_recent_submissions()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from public.submissions
  where id in (
    select id
    from public.submissions
    order by created_at desc, id desc
    offset 50
  );
  return null;
end;
$$;

drop trigger if exists submissions_keep_recent on public.submissions;
create trigger submissions_keep_recent
  after insert on public.submissions
  for each statement
  execute function public.keep_recent_submissions();

-- Signed-in staff can read everything. There is no insert, update or delete policy,
-- so the public API cannot write or change rows at all. The submit-lead edge function
-- uses the service role key, which bypasses row level security.
drop policy if exists "signed in staff can read submissions" on public.submissions;
create policy "signed in staff can read submissions"
  on public.submissions
  for select
  to authenticated
  using (true);

-- If the table was created before the form was trimmed, drop the fields it no
-- longer collects:
--   alter table public.submissions
--     drop column if exists company,
--     drop column if exists preferred_date,
--     drop column if exists notes;
