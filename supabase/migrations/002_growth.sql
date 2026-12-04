-- Pitchpage — migration 002: payments, analytics detail, templates, directory
-- Run in Supabase → SQL Editor after schema.sql. Safe to re-run.

-- Public profile fields
alter table public.profiles add column if not exists country text check (country ~ '^[A-Z]{2}$');
alter table public.profiles add column if not exists verified boolean not null default false;
alter table public.profiles add column if not exists alerts_enabled boolean not null default true;

create index if not exists profiles_followers_idx on public.profiles (followers desc) where username is not null;
create index if not exists profiles_country_idx on public.profiles (country) where username is not null;

-- Users can't change plan / verification themselves (only the service role can)
create or replace function public.protect_plan()
returns trigger language plpgsql as $$
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    new.plan = old.plan;
    new.verified = old.verified;
  end if;
  return new;
end $$;

-- Private, owner-only account data (billing + alert throttle). Written only by the service role.
create table if not exists public.private_profiles (
  id                  uuid primary key references public.profiles (id) on delete cascade,
  ls_customer_id      text,
  ls_subscription_id  text,
  ls_portal_url       text,
  plan_renews_at      timestamptz,
  last_alert_at       timestamptz,
  updated_at          timestamptz not null default now()
);
alter table public.private_profiles enable row level security;
drop policy if exists "private owner read" on public.private_profiles;
create policy "private owner read" on public.private_profiles for select using (auth.uid() = id);

-- Page views: one row per visit, with time on page
alter table public.page_views add column if not exists view_key uuid unique;
alter table public.page_views add column if not exists duration_ms integer check (duration_ms >= 0);
