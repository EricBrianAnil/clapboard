-- Clapboard POC: live confirmations from personal share links.
-- Run once in Supabase: SQL Editor > New query > paste > Run.

create table if not exists public.confirmations (
  id          bigint generated always as identity primary key,
  sheet_id    text not null,          -- project id + shoot day id, e.g. p1_d1
  person_id   text not null,          -- cast member id inside that project
  person_name text,
  status      text not null check (status in ('confirmed', 'cant')),
  project     text,
  shoot_date  date,
  created_at  timestamptz not null default now()
);

create index if not exists confirmations_sheet_idx
  on public.confirmations (sheet_id, created_at desc);

alter table public.confirmations enable row level security;

-- POC policies: anyone holding the public key can add a reply and read replies.
-- Production would sign each personal link and write through an edge function instead.
drop policy if exists "poc insert" on public.confirmations;
create policy "poc insert" on public.confirmations
  for insert to anon
  with check (char_length(sheet_id) < 80 and char_length(person_id) < 40);

drop policy if exists "poc read" on public.confirmations;
create policy "poc read" on public.confirmations
  for select to anon
  using (true);
