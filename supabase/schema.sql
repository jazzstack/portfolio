-- ─────────────────────────────────────────────────────────────────────────────
--  The Pointer — Supabase schema for the contact form
--  Run this once in the Supabase dashboard → SQL Editor → New query.
--
--  Security model
--  • RLS is enabled on public.messages.
--  • The browser never talks to Supabase directly. Only the server route
--    /api/contact uses the anon key, and the anon role may ONLY insert.
--  • There is no SELECT / UPDATE / DELETE policy, so nobody with the anon key
--    can read, change or remove submitted messages.
--  • Read messages in the Supabase Table Editor (or with the service-role key
--    on a trusted server). Never ship the service-role key to the browser.
-- ─────────────────────────────────────────────────────────────────────────────

create extension if not exists pgcrypto;

create table if not exists public.messages (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  name          text not null
                check (char_length(btrim(name)) between 2 and 80),
  email         text not null
                check (
                  char_length(email) <= 254
                  and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]{2,}$'
                ),
  project_type  text not null
                check (char_length(project_type) between 2 and 60),
  budget        text not null default 'Not sure yet'
                check (char_length(budget) between 1 and 60),
  message       text not null
                check (char_length(btrim(message)) between 20 and 3000)
);

comment on table public.messages is 'Contact form submissions for The Pointer portfolio. Insert-only for the anon role.';

create index if not exists messages_created_at_idx on public.messages (created_at desc);

-- Row Level Security ---------------------------------------------------------
alter table public.messages enable row level security;

-- Start from zero privileges for the public API roles, then allow inserts only.
revoke all on table public.messages from anon, authenticated;
grant insert on table public.messages to anon, authenticated;

-- Make sure the API roles can reach the schema in the first place.
grant usage on schema public to anon, authenticated;

drop policy if exists "Anyone may submit a contact message" on public.messages;

create policy "Anyone may submit a contact message"
  on public.messages
  for insert
  to anon, authenticated
  with check (
    char_length(btrim(name)) between 2 and 80
    and char_length(email) <= 254
    and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]{2,}$'
    and char_length(project_type) between 2 and 60
    and char_length(budget) between 1 and 60
    and char_length(btrim(message)) between 20 and 3000
  );

-- No SELECT / UPDATE / DELETE policies are created on purpose.
-- If you ever add them, scope them to auth.uid() = owner or service_role only.

-- Optional sanity check (run separately):
--   select tablename, rowsecurity from pg_tables where schemaname = 'public' and tablename = 'messages';
--   select policyname, cmd, roles from pg_policies where tablename = 'messages';
