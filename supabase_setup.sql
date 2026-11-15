-- ============================================================
-- AURA AI – Full Database Setup for Supabase
-- Run this in: Supabase Dashboard → SQL Editor → New Query
-- ============================================================

-- ── 1. PROJECTS ─────────────────────────────────────────────
create table if not exists public.projects (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  client       text not null default '',
  category     text not null default '',
  description  text not null default '',
  image_url    text not null default '',
  project_url  text not null default '',
  embed_code   text,
  featured     boolean not null default false,
  published    boolean not null default false,
  sort_order   integer not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- ── 2. INQUIRIES ────────────────────────────────────────────
create table if not exists public.inquiries (
  id               uuid primary key default gen_random_uuid(),
  full_name        text not null,
  company          text not null default '',
  email            text not null,
  phone            text,
  project_type     text not null default '',
  budget           text not null default '',
  timeline         text not null default '',
  details          text not null default '',
  reference_url    text not null default '',
  target_platform  text,
  duration         text,
  status           text not null default 'new'
                     check (status in ('new','contacted','in_progress','completed','archived')),
  created_at       timestamptz not null default now()
);

-- ── 3. SERVICES ─────────────────────────────────────────────
create table if not exists public.services (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  description   text not null default '',
  icon          text not null default '',
  display_order integer not null default 0,
  is_active     boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ── 4. PRICING PLANS ────────────────────────────────────────
create table if not exists public.pricing_plans (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  price      text not null default '',
  tagline    text not null default '',
  features   text[] not null default '{}',
  cta_text   text not null default 'Get Started',
  is_popular boolean not null default false,
  is_enabled boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ── 5. TESTIMONIALS ─────────────────────────────────────────
create table if not exists public.testimonials (
  id           uuid primary key default gen_random_uuid(),
  client_name  text not null,
  company      text not null default '',
  position     text not null default '',
  quote        text not null default '',
  avatar_url   text not null default '',
  is_published boolean not null default true,
  sort_order   integer not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- ── 6. SITE CONTENT ─────────────────────────────────────────
create table if not exists public.site_content (
  id         uuid primary key default gen_random_uuid(),
  section    text not null unique,
  data       jsonb not null default '{}',
  updated_at timestamptz not null default now()
);

-- ── 7. CAPABILITIES ─────────────────────────────────────────
create table if not exists public.capabilities (
  id               uuid primary key default gen_random_uuid(),
  label            text not null,
  image_url        text not null default '',
  video_url        text,
  embed_code       text,
  instagram_embed  text,
  sort_order       integer not null default 0,
  is_active        boolean not null default true,
  href             text,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

-- ============================================================
-- ROW LEVEL SECURITY
-- Allow public reads; restrict writes to authenticated users
-- (or disable RLS entirely for a quick start — uncomment below)
-- ============================================================

-- Enable RLS on all tables
alter table public.projects      enable row level security;
alter table public.inquiries     enable row level security;
alter table public.services      enable row level security;
alter table public.pricing_plans enable row level security;
alter table public.testimonials  enable row level security;
alter table public.site_content  enable row level security;
alter table public.capabilities  enable row level security;

-- Public SELECT for content tables
create policy "public_read_projects"
  on public.projects for select using (true);

create policy "public_read_services"
  on public.services for select using (true);

create policy "public_read_pricing"
  on public.pricing_plans for select using (true);

create policy "public_read_testimonials"
  on public.testimonials for select using (true);

create policy "public_read_site_content"
  on public.site_content for select using (true);

create policy "public_read_capabilities"
  on public.capabilities for select using (true);

-- Allow anyone to INSERT an inquiry (contact form)
create policy "public_insert_inquiry"
  on public.inquiries for insert with check (true);

-- Allow anyone to SELECT inquiries (admin reads all)
-- For a real app you'd restrict this to authenticated users only
create policy "public_read_inquiries"
  on public.inquiries for select using (true);

-- Allow full access for all tables (anon key – for admin panel)
-- These permissive policies let your admin panel do inserts/updates/deletes
-- without requiring Supabase Auth. Tighten these once you add real auth.
create policy "anon_all_projects"
  on public.projects for all using (true) with check (true);

create policy "anon_all_inquiries_update"
  on public.inquiries for update using (true) with check (true);

create policy "anon_all_inquiries_delete"
  on public.inquiries for delete using (true);

create policy "anon_all_services"
  on public.services for all using (true) with check (true);

create policy "anon_all_pricing"
  on public.pricing_plans for all using (true) with check (true);

create policy "anon_all_testimonials"
  on public.testimonials for all using (true) with check (true);

create policy "anon_all_site_content"
  on public.site_content for all using (true) with check (true);

create policy "anon_all_capabilities"
  on public.capabilities for all using (true) with check (true);

-- ============================================================
-- Done! All tables created with RLS policies.
-- ============================================================

