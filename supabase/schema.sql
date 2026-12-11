-- Run this once in Supabase: SQL Editor -> New query -> paste -> Run.
create table if not exists public.reports (
  id                 text primary key,
  tracking_code_hash text not null unique,
  assigned_org_id    text not null,
  is_sample          boolean not null default false,
  data               jsonb not null,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create index if not exists reports_org_created_idx
  on public.reports (assigned_org_id, created_at desc);

-- Lock the table down: only the server (service-role key) can touch it.
-- Row Level Security on + no policies = the public anon key can read nothing.
alter table public.reports enable row level security;
revoke all on public.reports from anon, authenticated;
