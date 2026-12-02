-- Pitchpage — database schema (MVP / Phase 1)
-- Run once in Supabase → SQL Editor → New query → paste → Run.
-- Safe to re-run. Works on a fresh project AND on the old Creator Deal Assistant project.

-- ============ MIGRATION FROM AN OLDER "profiles" TABLE ============
-- If an older profiles table exists without our columns, it is MOVED to the "legacy" schema
-- (legacy.profiles — nothing is deleted), and the new table is created in its place.
create schema if not exists legacy;
do $$
begin
  if exists (select 1 from information_schema.tables where table_schema = 'public' and table_name = 'profiles')
     and not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'profiles' and column_name = 'username') then
    if exists (select 1 from information_schema.tables where table_schema = 'legacy' and table_name = 'profiles') then
      raise exception 'legacy.profiles already exists. Rename it, then run again.';
    end if;
    alter table public.profiles set schema legacy;
  end if;
end $$;
drop function if exists public.handle_new_auth_user() cascade;
drop function if exists public.set_profiles_updated_at() cascade;

-- ============ PROFILES ============
create table if not exists public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  username      text unique check (username ~ '^[a-z0-9._]{3,30}$'),
  display_name  text,
  bio           text check (char_length(bio) <= 400),
  avatar_url    text,
  niches        text[] not null default '{}',
  location      text,
  languages     text[] not null default '{}',
  tiktok_url    text,
  instagram_url text,
  youtube_url   text,
  followers     integer check (followers >= 0),
  avg_views     integer check (avg_views >= 0),
  engagement    numeric(5,2) check (engagement >= 0 and engagement <= 100),
  past_brands   text[] not null default '{}',
  template      text not null default 'aurora',
  plan          text not null default 'free' check (plan in ('free', 'pro', 'business', 'lifetime')),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- Create an empty profile row for every new user (username is chosen in onboarding)
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (new.id, new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'avatar_url')
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users for each row execute function public.handle_new_user();

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

-- Users must not be able to upgrade their own plan. Only the service role (payment webhook) may change it.
create or replace function public.protect_plan()
returns trigger language plpgsql as $$
begin
  if new.plan is distinct from old.plan and coalesce(auth.role(), '') <> 'service_role' then
    new.plan = old.plan;
  end if;
  return new;
end $$;

drop trigger if exists profiles_protect_plan on public.profiles;
create trigger profiles_protect_plan before update on public.profiles
  for each row execute function public.protect_plan();

-- ============ VIDEOS ============
create table if not exists public.videos (
  id          uuid primary key default gen_random_uuid(),
  profile_id  uuid not null references public.profiles (id) on delete cascade,
  url         text not null,
  title       text,
  position    integer not null default 0,
  created_at  timestamptz not null default now()
);
create index if not exists videos_profile_idx on public.videos (profile_id, position);

-- Free plan: max 5 videos
create or replace function public.enforce_video_limit()
returns trigger language plpgsql as $$
declare p text; n int;
begin
  select plan into p from public.profiles where id = new.profile_id;
  if p = 'free' then
    select count(*) into n from public.videos where profile_id = new.profile_id;
    if n >= 5 then
      raise exception 'Free plan allows up to 5 videos. Upgrade to Pro for unlimited.';
    end if;
  end if;
  return new;
end $$;

drop trigger if exists videos_limit on public.videos;
create trigger videos_limit before insert on public.videos
  for each row execute function public.enforce_video_limit();

-- ============ SERVICES (rate card) ============
create table if not exists public.services (
  id          uuid primary key default gen_random_uuid(),
  profile_id  uuid not null references public.profiles (id) on delete cascade,
  title       text not null,
  price       text,
  description text,
  position    integer not null default 0,
  created_at  timestamptz not null default now()
);
create index if not exists services_profile_idx on public.services (profile_id, position);

-- ============ INQUIRIES (brand → creator) ============
create table if not exists public.inquiries (
  id            uuid primary key default gen_random_uuid(),
  profile_id    uuid not null references public.profiles (id) on delete cascade,
  brand_name    text not null check (char_length(brand_name) between 1 and 120),
  contact_name  text check (char_length(contact_name) <= 120),
  email         text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  budget        text check (char_length(budget) <= 60),
  message       text not null check (char_length(message) between 1 and 3000),
  status        text not null default 'new' check (status in ('new', 'read', 'archived')),
  created_at    timestamptz not null default now()
);
create index if not exists inquiries_profile_idx on public.inquiries (profile_id, created_at desc);

-- ============ PAGE VIEWS (analytics) ============
create table if not exists public.page_views (
  id          bigint generated always as identity primary key,
  profile_id  uuid not null references public.profiles (id) on delete cascade,
  country     text,
  device      text check (device in ('mobile', 'desktop', 'tablet')),
  referrer    text,
  created_at  timestamptz not null default now()
);
create index if not exists page_views_profile_idx on public.page_views (profile_id, created_at desc);

-- ============ ROW LEVEL SECURITY ============
alter table public.profiles   enable row level security;
alter table public.videos     enable row level security;
alter table public.services   enable row level security;
alter table public.inquiries  enable row level security;
alter table public.page_views enable row level security;

-- Profiles: public pages are readable by anyone; owners edit their own
drop policy if exists "profiles public read" on public.profiles;
create policy "profiles public read" on public.profiles for select
  using (username is not null or auth.uid() = id);
drop policy if exists "profiles owner update" on public.profiles;
create policy "profiles owner update" on public.profiles for update
  using (auth.uid() = id) with check (auth.uid() = id);

-- Videos & services: public read, owner write
drop policy if exists "videos public read" on public.videos;
create policy "videos public read" on public.videos for select using (true);
drop policy if exists "videos owner write" on public.videos;
create policy "videos owner write" on public.videos for all
  using (auth.uid() = profile_id) with check (auth.uid() = profile_id);

drop policy if exists "services public read" on public.services;
create policy "services public read" on public.services for select using (true);
drop policy if exists "services owner write" on public.services;
create policy "services owner write" on public.services for all
  using (auth.uid() = profile_id) with check (auth.uid() = profile_id);

-- Inquiries: anyone can send one to a published profile; only the owner reads/updates
drop policy if exists "inquiries anyone insert" on public.inquiries;
create policy "inquiries anyone insert" on public.inquiries for insert
  with check (status = 'new' and exists (select 1 from public.profiles p where p.id = profile_id and p.username is not null));
drop policy if exists "inquiries owner read" on public.inquiries;
create policy "inquiries owner read" on public.inquiries for select using (auth.uid() = profile_id);
drop policy if exists "inquiries owner update" on public.inquiries;
create policy "inquiries owner update" on public.inquiries for update
  using (auth.uid() = profile_id) with check (auth.uid() = profile_id);
drop policy if exists "inquiries owner delete" on public.inquiries;
create policy "inquiries owner delete" on public.inquiries for delete using (auth.uid() = profile_id);

-- Page views: anyone can record a view of a published profile; only the owner reads
drop policy if exists "views anyone insert" on public.page_views;
create policy "views anyone insert" on public.page_views for insert
  with check (exists (select 1 from public.profiles p where p.id = profile_id and p.username is not null));
drop policy if exists "views owner read" on public.page_views;
create policy "views owner read" on public.page_views for select using (auth.uid() = profile_id);

-- ============ STORAGE: avatars ============
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

drop policy if exists "avatars public read" on storage.objects;
create policy "avatars public read" on storage.objects for select using (bucket_id = 'avatars');
drop policy if exists "avatars owner upload" on storage.objects;
create policy "avatars owner upload" on storage.objects for insert
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "avatars owner update" on storage.objects;
create policy "avatars owner update" on storage.objects for update
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "avatars owner delete" on storage.objects;
create policy "avatars owner delete" on storage.objects for delete
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

-- ============ BACKFILL: give every existing user a profile row ============
insert into public.profiles (id, display_name)
select u.id, u.raw_user_meta_data ->> 'full_name' from auth.users u
on conflict (id) do nothing;
