-- GlobalBrand Database Schema
-- Run this in the Supabase SQL editor to set up the database

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ─────────────────────────────────────────────
-- profiles
-- ─────────────────────────────────────────────
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text not null,
  full_name   text,
  avatar_url  text,
  subscription_status text not null default 'free'
    check (subscription_status in ('free', 'pro', 'enterprise')),
  subscription_expires_at timestamptz,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ─────────────────────────────────────────────
-- brands
-- ─────────────────────────────────────────────
create table if not exists public.brands (
  id          uuid primary key default uuid_generate_v4(),
  profile_id  uuid not null references public.profiles(id) on delete cascade,
  name        text not null,
  industry    text,
  brand_voice text,           -- e.g. "Professional yet playful"
  primary_color   text,       -- hex value
  secondary_color text,
  website     text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ─────────────────────────────────────────────
-- assets
-- ─────────────────────────────────────────────
create type asset_type as enum (
  'primary_logo',
  'icon',
  'social_header',
  'brand_pattern',
  'other'
);

create table if not exists public.assets (
  id          uuid primary key default uuid_generate_v4(),
  brand_id    uuid not null references public.brands(id) on delete cascade,
  name        text not null,
  asset_type  asset_type not null default 'other',
  storage_path text not null,   -- Supabase Storage object path
  public_url   text not null,
  mime_type    text,
  file_size    integer,          -- bytes
  created_at   timestamptz not null default now()
);

-- ─────────────────────────────────────────────
-- projects
-- ─────────────────────────────────────────────
create type project_status as enum ('draft', 'in_progress', 'completed');

create table if not exists public.projects (
  id              uuid primary key default uuid_generate_v4(),
  brand_id        uuid not null references public.brands(id) on delete cascade,
  name            text not null,
  source_content  text,          -- original copy (English)
  source_locale   text not null default 'en',
  target_locale   text not null, -- e.g. 'ar', 'fr'
  localized_content text,        -- AI-generated transcreation
  status          project_status not null default 'draft',
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- ─────────────────────────────────────────────
-- seo_metadata
-- ─────────────────────────────────────────────
create table if not exists public.seo_metadata (
  id              uuid primary key default uuid_generate_v4(),
  project_id      uuid not null references public.projects(id) on delete cascade,
  meta_title      text,
  meta_description text,
  og_title        text,
  og_description  text,
  og_image_url    text,
  alt_texts       jsonb,          -- { "asset_id": "alt text", ... }
  target_keywords text[],
  generated_at    timestamptz not null default now()
);

-- ─────────────────────────────────────────────
-- Row Level Security
-- ─────────────────────────────────────────────
alter table public.profiles    enable row level security;
alter table public.brands      enable row level security;
alter table public.assets      enable row level security;
alter table public.projects    enable row level security;
alter table public.seo_metadata enable row level security;

-- profiles: users can only read/write their own row
create policy "profiles: own row" on public.profiles
  for all using (auth.uid() = id);

-- brands: accessible by owner
create policy "brands: owner access" on public.brands
  for all using (
    profile_id = auth.uid()
  );

-- assets: accessible via brand ownership
create policy "assets: owner access" on public.assets
  for all using (
    exists (
      select 1 from public.brands b
      where b.id = assets.brand_id and b.profile_id = auth.uid()
    )
  );

-- projects: accessible via brand ownership
create policy "projects: owner access" on public.projects
  for all using (
    exists (
      select 1 from public.brands b
      where b.id = projects.brand_id and b.profile_id = auth.uid()
    )
  );

-- seo_metadata: accessible via project → brand ownership
create policy "seo_metadata: owner access" on public.seo_metadata
  for all using (
    exists (
      select 1 from public.projects p
      join public.brands b on b.id = p.brand_id
      where p.id = seo_metadata.project_id and b.profile_id = auth.uid()
    )
  );

-- ─────────────────────────────────────────────
-- Trigger: auto-create profile on signup
-- ─────────────────────────────────────────────
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ─────────────────────────────────────────────
-- Trigger: updated_at auto-update
-- ─────────────────────────────────────────────
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at before update on public.profiles
  for each row execute procedure public.set_updated_at();
create trigger brands_updated_at before update on public.brands
  for each row execute procedure public.set_updated_at();
create trigger projects_updated_at before update on public.projects
  for each row execute procedure public.set_updated_at();

-- ─────────────────────────────────────────────
-- Storage bucket
-- ─────────────────────────────────────────────
-- Run in Supabase dashboard or via CLI:
-- insert into storage.buckets (id, name, public) values ('brand-assets', 'brand-assets', true);
