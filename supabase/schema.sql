-- =============================================
-- BAT CLIENT DASHBOARD — SUPABASE SCHEMA
-- Run this in your Supabase SQL Editor
-- =============================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- =============================================
-- PROFILES (extends Supabase auth.users)
-- =============================================
create table public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  role text not null default 'client' check (role in ('admin', 'client')),
  full_name text,
  company_name text,
  phone text,
  avatar_url text,
  onboarding_completed boolean default false,
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

create policy "Admins can view all profiles"
  on public.profiles for select
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- =============================================
-- ONBOARDING DATA
-- =============================================
create table public.onboarding (
  id uuid default uuid_generate_v4() primary key,
  client_id uuid references public.profiles(id) on delete cascade unique,
  website text,
  industry text,
  monthly_revenue_range text,
  current_marketing text[],
  primary_goal text,
  monthly_budget_range text,
  interested_services text[],
  created_at timestamptz default now()
);

alter table public.onboarding enable row level security;

create policy "Clients can manage own onboarding"
  on public.onboarding for all using (auth.uid() = client_id);

create policy "Admins can view all onboarding"
  on public.onboarding for select
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- =============================================
-- SERVICES (master list)
-- =============================================
create table public.services (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  slug text not null unique,
  description text,
  icon text,
  base_price numeric,
  created_at timestamptz default now()
);

-- Seed services
insert into public.services (name, slug, description, icon) values
  ('SEO', 'seo', 'Search engine optimisation to grow organic traffic', 'Search'),
  ('Paid Ads', 'paid-ads', 'Google & Meta advertising campaigns', 'Megaphone'),
  ('Social Media Management', 'social-media', 'Content, posting and engagement management', 'Share2'),
  ('Content Marketing', 'content-marketing', 'Blogs, articles and content strategy', 'FileText'),
  ('Email Marketing', 'email-marketing', 'Campaigns, automation and list management', 'Mail'),
  ('Web Design & Development', 'web-dev', 'Website design, development and maintenance', 'Globe'),
  ('Analytics & Reporting', 'analytics', 'GA4 setup, dashboards and monthly reports', 'BarChart3');

-- =============================================
-- CLIENT SERVICES (what each client has)
-- =============================================
create table public.client_services (
  id uuid default uuid_generate_v4() primary key,
  client_id uuid references public.profiles(id) on delete cascade,
  service_id uuid references public.services(id) on delete cascade,
  status text default 'active' check (status in ('active', 'paused', 'completed', 'pending')),
  start_date date,
  end_date date,
  notes text,
  ga4_property_id text,
  created_at timestamptz default now(),
  unique(client_id, service_id)
);

alter table public.client_services enable row level security;

create policy "Clients can view own services"
  on public.client_services for select using (auth.uid() = client_id);

create policy "Admins can manage all client services"
  on public.client_services for all
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- =============================================
-- INVOICES
-- =============================================
create table public.invoices (
  id uuid default uuid_generate_v4() primary key,
  client_id uuid references public.profiles(id) on delete cascade,
  invoice_number text unique,
  type text not null check (type in ('retainer', 'project')),
  description text,
  amount numeric not null,
  currency text default 'INR',
  status text default 'due' check (status in ('paid', 'due', 'overdue', 'draft')),
  due_date date,
  paid_at timestamptz,
  payment_ref text,   -- client's UPI transaction ID or reference
  created_at timestamptz default now()
);

alter table public.invoices enable row level security;

create policy "Clients can view own invoices"
  on public.invoices for select using (auth.uid() = client_id);

create policy "Admins can manage all invoices"
  on public.invoices for all
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- =============================================
-- CONTENT APPROVALS
-- =============================================
create table public.content_approvals (
  id uuid default uuid_generate_v4() primary key,
  client_id uuid references public.profiles(id) on delete cascade,
  title text not null,
  type text not null check (type in ('social_post', 'ad_copy', 'blog', 'email', 'other')),
  preview_url text,
  preview_text text,
  file_url text,
  status text default 'pending' check (status in ('pending', 'approved', 'changes_requested')),
  client_notes text,
  due_date date,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.content_approvals enable row level security;

create policy "Clients can view and update own content"
  on public.content_approvals for select using (auth.uid() = client_id);

create policy "Clients can update own content status"
  on public.content_approvals for update using (auth.uid() = client_id);

create policy "Admins can manage all content"
  on public.content_approvals for all
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- =============================================
-- RECOMMENDATIONS (upsells)
-- =============================================
create table public.recommendations (
  id uuid default uuid_generate_v4() primary key,
  client_id uuid references public.profiles(id) on delete cascade,
  service_id uuid references public.services(id) on delete cascade,
  reason text,
  dismissed boolean default false,
  created_at timestamptz default now()
);

alter table public.recommendations enable row level security;

create policy "Clients can view and dismiss own recommendations"
  on public.recommendations for all using (auth.uid() = client_id);

create policy "Admins can manage all recommendations"
  on public.recommendations for all
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- =============================================
-- SUPPORT LOG (manual log of WhatsApp threads)
-- =============================================
create table public.support_log (
  id uuid default uuid_generate_v4() primary key,
  client_id uuid references public.profiles(id) on delete cascade,
  topic text not null,
  status text default 'open' check (status in ('open', 'resolved')),
  notes text,
  created_at timestamptz default now()
);

alter table public.support_log enable row level security;

create policy "Clients can view own support log"
  on public.support_log for select using (auth.uid() = client_id);

create policy "Admins can manage all support"
  on public.support_log for all
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- =============================================
-- SERVICE REQUESTS (client-initiated)
-- =============================================
create table public.service_requests (
  id uuid default uuid_generate_v4() primary key,
  client_id uuid references public.profiles(id) on delete cascade,
  service_id uuid references public.services(id) on delete cascade,
  message text,
  status text default 'pending' check (status in ('pending', 'contacted', 'added', 'declined')),
  created_at timestamptz default now()
);

alter table public.service_requests enable row level security;

create policy "Clients can create and view own requests"
  on public.service_requests for all using (auth.uid() = client_id);

create policy "Admins can manage all service requests"
  on public.service_requests for all
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));
