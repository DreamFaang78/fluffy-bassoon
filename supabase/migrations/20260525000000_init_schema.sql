-- 20260525000000_init_schema.sql
-- Initialize database schema for NicWin uPVC & Aluminium B2B digital platform

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ==========================================
-- 1. TABLES DEFINITION
-- ==========================================

-- profiles: Extended user information linked to auth.users
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text,
  phone text,
  email text,
  role text not null check (role in ('super_admin', 'staff_admin', 'client')),
  status text not null default 'active' check (status in ('active', 'disabled')),
  company text,
  designation text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- categories: Product categories hierarchy
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  parent_id uuid references public.categories(id) on delete set null,
  type text check (type in ('window', 'door', 'other')),
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- products: Product configurations & meta data
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete set null,
  name text not null,
  slug text unique not null,
  short_description text,
  description text,
  specs jsonb not null default '{}'::jsonb,
  features jsonb not null default '[]'::jsonb,
  benefits jsonb not null default '[]'::jsonb,
  glass_options jsonb not null default '[]'::jsonb,
  hardware_options jsonb not null default '[]'::jsonb,
  colour_options jsonb not null default '[]'::jsonb,
  dimensions jsonb not null default '{}'::jsonb,
  datasheet_url text,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  seo_title text,
  seo_description text,
  og_image text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- product_images: Product photo gallery
create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  url text not null,
  alt text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- projects: Case studies / portfolio projects
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  city text not null,
  region text not null,
  client_type text not null check (client_type in ('residential', 'commercial', 'institutional', 'developer')),
  project_type text not null,
  year integer not null,
  completion_date date,
  description text,
  challenge text,
  solution text,
  result text,
  products_used jsonb not null default '[]'::jsonb,
  client_quote text,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  seo_title text,
  seo_description text,
  og_image text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- project_images: Project photo gallery
create table if not exists public.project_images (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  url text not null,
  caption text,
  alt text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- leads: Central lead management system
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  whatsapp text,
  email text,
  company text,
  designation text,
  city text not null,
  district text,
  state text not null default 'Bihar',
  pin_code text,
  product_id uuid references public.products(id) on delete set null,
  product_category text,
  product_type text,
  colour_preference text,
  quantity integer,
  project_type text check (project_type in ('residential', 'commercial', 'institutional', 'builder', 'contractor', 'dealer', 'other')),
  project_name text,
  expected_timeline text,
  message text,
  stage text not null default 'new' check (stage in ('new', 'contacted', 'quote_sent', 'negotiation', 'won', 'lost', 'on_hold')),
  score integer not null default 0,
  priority text not null default 'low' check (priority in ('low', 'medium', 'high')),
  source text not null default 'website',
  page_url text,
  device text,
  ip text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  assigned_to uuid references public.profiles(id) on delete set null,
  next_follow_up_at timestamptz,
  last_contacted_at timestamptz,
  lost_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- lead_notes: Internal and client visible updates for leads
create table if not exists public.lead_notes (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete set null,
  note text not null,
  type text not null default 'general' check (type in ('general', 'system', 'follow_up')),
  is_client_visible boolean not null default false,
  created_at timestamptz not null default now()
);

-- lead_communications: Communication history logging
create table if not exists public.lead_communications (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  channel text not null check (channel in ('call', 'whatsapp', 'email', 'sms', 'meeting')),
  direction text not null check (direction in ('inbound', 'outbound')),
  summary text,
  metadata jsonb not null default '{}'::jsonb,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- inquiries: Generic contact queries
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text,
  subject text,
  message text not null,
  form_type text not null default 'contact',
  page_url text,
  ip text,
  status text not null default 'new' check (status in ('new', 'resolved', 'converted')),
  converted_to_lead_id uuid references public.leads(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- clients: Confirmed B2B / retail clients
create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles(id) on delete set null,
  company text,
  gst text,
  primary_contact text not null,
  phone text not null,
  email text,
  city text not null,
  address text not null,
  status text not null default 'active' check (status in ('active', 'inactive')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- client_orders: Active production and installation orders
create table if not exists public.client_orders (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  lead_id uuid references public.leads(id) on delete set null,
  order_number text unique not null,
  status text not null default 'confirmed' check (status in ('confirmed', 'in_production', 'dispatched', 'installed', 'cancelled')),
  expected_date date,
  amount numeric(12, 2) not null default 0.00,
  pending_amount numeric(12, 2) not null default 0.00,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- documents: client documents repository (quotes, invoices, challans, etc.)
create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  order_id uuid references public.client_orders(id) on delete set null,
  type text not null check (type in ('quotation', 'invoice', 'delivery_challan', 'warranty', 'other')),
  name text not null,
  file_url text not null,
  file_path text not null,
  file_size integer,
  mime_type text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- support_tickets: client complaints and tickets
create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  subject text not null,
  message text not null,
  status text not null default 'open' check (status in ('open', 'in_progress', 'resolved', 'closed')),
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  assigned_to uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- blog_posts: Dynamic blog CMS
create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  excerpt text,
  body text not null,
  category text not null,
  author_id uuid references public.profiles(id) on delete set null,
  status text not null default 'draft' check (status in ('draft', 'published')),
  featured_image text,
  meta_title text,
  meta_description text,
  og_image text,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- testimonials: Verified reviews
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  company text,
  city text not null,
  rating integer not null check (rating between 1 and 5),
  message text not null,
  photo_url text,
  is_verified boolean not null default false,
  is_active boolean not null default false,
  source text not null default 'website',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- analytics_events: Tracking customer interactions
create table if not exists public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  session_id text not null,
  event_name text not null,
  page text not null,
  data jsonb not null default '{}'::jsonb,
  ip text,
  device text,
  user_agent text,
  created_at timestamptz not null default now()
);

-- cookie_consents: Tracking GDPR cookie logs
create table if not exists public.cookie_consents (
  id uuid primary key default gen_random_uuid(),
  session_id text not null,
  ip text,
  choices jsonb not null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

-- notifications: In-app real-time alerts
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null,
  title text not null,
  message text not null,
  data jsonb not null default '{}'::jsonb,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- settings: General system configuration KV
create table if not exists public.settings (
  id uuid primary key default gen_random_uuid(),
  key text unique not null,
  value jsonb not null,
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

-- integration_logs: logs of SMTP, WhatsApp, SMS
create table if not exists public.integration_logs (
  id uuid primary key default gen_random_uuid(),
  type text not null,
  payload jsonb,
  status text not null,
  response jsonb,
  error text,
  created_at timestamptz not null default now()
);

-- catalogue_downloads: Lead logging for catalogues
create table if not exists public.catalogue_downloads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text,
  city text not null,
  catalogue_url text,
  lead_id uuid references public.leads(id) on delete set null,
  page_url text,
  created_at timestamptz not null default now()
);


-- ==========================================
-- 2. SECURITY & RLS POLICIES HELPERS
-- ==========================================

-- Enable Row Level Security (RLS) on all tables
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.projects enable row level security;
alter table public.project_images enable row level security;
alter table public.leads enable row level security;
alter table public.lead_notes enable row level security;
alter table public.lead_communications enable row level security;
alter table public.inquiries enable row level security;
alter table public.clients enable row level security;
alter table public.client_orders enable row level security;
alter table public.documents enable row level security;
alter table public.support_tickets enable row level security;
alter table public.blog_posts enable row level security;
alter table public.testimonials enable row level security;
alter table public.analytics_events enable row level security;
alter table public.cookie_consents enable row level security;
alter table public.notifications enable row level security;
alter table public.settings enable row level security;
alter table public.integration_logs enable row level security;
alter table public.catalogue_downloads enable row level security;

-- Helper functions for policies
create or replace function public.is_admin()
returns boolean security definer set search_path = public as $$
begin
  return exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('super_admin', 'staff_admin')
  );
end;
$$ language plpgsql;

create or replace function public.is_super_admin()
returns boolean security definer set search_path = public as $$
begin
  return exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'super_admin'
  );
end;
$$ language plpgsql;

create or replace function public.is_client()
returns boolean security definer set search_path = public as $$
begin
  return exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'client'
  );
end;
$$ language plpgsql;


-- ==========================================
-- 3. SPECIFIC POLICIES CREATION
-- ==========================================

-- profiles policies
create policy "Allow select profiles for owner or admin" on public.profiles
  for select using (auth.uid() = id or public.is_admin());

create policy "Allow insert on profiles for admins or self on signup" on public.profiles
  for insert with check (public.is_admin() or auth.uid() = id);

create policy "Allow update profiles for owner or super admin" on public.profiles
  for update using (auth.uid() = id or public.is_super_admin())
  with check (auth.uid() = id or public.is_super_admin());

create policy "Allow delete profiles for super admins only" on public.profiles
  for delete using (public.is_super_admin());

-- categories policies
create policy "Allow select categories for all when active, or admin when not" on public.categories
  for select using (is_active = true or public.is_admin());

create policy "Admin read write categories" on public.categories
  for all using (public.is_admin());

-- products & product_images policies
create policy "Allow select active products" on public.products
  for select using (is_active = true or public.is_admin());

create policy "Admin read write products" on public.products
  for all using (public.is_admin());

create policy "Allow select product images" on public.product_images
  for select using (true);

create policy "Admin read write product images" on public.product_images
  for all using (public.is_admin());

-- projects & project_images policies
create policy "Allow select active projects" on public.projects
  for select using (is_active = true or public.is_admin());

create policy "Admin read write projects" on public.projects
  for all using (public.is_admin());

create policy "Allow select project images" on public.project_images
  for select using (true);

create policy "Admin read write project images" on public.project_images
  for all using (public.is_admin());

-- leads policies (Anonymous inserts allowed for public forms, select allowed for admins or matching clients)
create policy "Allow public leads insertion" on public.leads
  for insert with check (true);

create policy "Allow admins to access leads, or clients linked to lead contact info" on public.leads
  for select using (
    public.is_admin() or 
    exists (
      select 1 from public.profiles p 
      where p.id = auth.uid() and (p.phone = phone or p.email = email)
    )
  );

create policy "Admin manage leads" on public.leads
  for all using (public.is_admin());

-- lead_notes policies (Only visible to client if flagged so)
create policy "Allow admins to access all lead notes, and client owners if visible" on public.lead_notes
  for select using (
    public.is_admin() or 
    (
      is_client_visible = true and 
      exists (
        select 1 from public.leads l 
        join public.profiles p on (p.phone = l.phone or p.email = l.email)
        where l.id = lead_id and p.id = auth.uid()
      )
    )
  );

create policy "Admin manage lead notes" on public.lead_notes
  for all using (public.is_admin());

-- lead_communications policies (Admins only)
create policy "Admins access communications" on public.lead_communications
  for all using (public.is_admin());

-- inquiries policies (Public insertion, admins review)
create policy "Public insert inquiries" on public.inquiries
  for insert with check (true);

create policy "Allow admins or owners select inquiries" on public.inquiries
  for select using (
    public.is_admin() or 
    exists (
      select 1 from public.profiles p 
      where p.id = auth.uid() and (p.phone = phone or p.email = email)
    )
  );

create policy "Admin manage inquiries" on public.inquiries
  for all using (public.is_admin());

-- clients policies
create policy "Allow select clients for admin or self profile" on public.clients
  for select using (public.is_admin() or profile_id = auth.uid());

create policy "Admin manage clients" on public.clients
  for all using (public.is_admin());

-- client_orders policies
create policy "Allow select orders for admin or client owner" on public.client_orders
  for select using (
    public.is_admin() or 
    exists (
      select 1 from public.clients c 
      where c.id = client_id and c.profile_id = auth.uid()
    )
  );

create policy "Admin manage client orders" on public.client_orders
  for all using (public.is_admin());

-- documents policies
create policy "Allow select documents for admin or client owner" on public.documents
  for select using (
    public.is_admin() or 
    exists (
      select 1 from public.clients c 
      where c.id = client_id and c.profile_id = auth.uid()
    )
  );

create policy "Admin manage documents" on public.documents
  for all using (public.is_admin());

-- support_tickets policies
create policy "Allow select support tickets for admin or owner" on public.support_tickets
  for select using (
    public.is_admin() or 
    exists (
      select 1 from public.clients c 
      where c.id = client_id and c.profile_id = auth.uid()
    )
  );

create policy "Allow client owner to insert ticket" on public.support_tickets
  for insert with check (
    public.is_admin() or
    exists (
      select 1 from public.clients c 
      where c.id = client_id and c.profile_id = auth.uid()
    )
  );

create policy "Allow client update own ticket or admin" on public.support_tickets
  for update using (
    public.is_admin() or
    (
      exists (
        select 1 from public.clients c 
        where c.id = client_id and c.profile_id = auth.uid()
      ) and status = 'open'
    )
  );

create policy "Admin delete support tickets" on public.support_tickets
  for delete using (public.is_admin());

-- blog_posts policies
create policy "Allow public select published blogs" on public.blog_posts
  for select using (status = 'published' or public.is_admin());

create policy "Admin manage blog posts" on public.blog_posts
  for all using (public.is_admin());

-- testimonials policies
create policy "Allow public select active testimonials" on public.testimonials
  for select using (is_active = true or public.is_admin());

create policy "Admin manage testimonials" on public.testimonials
  for all using (public.is_admin());

-- analytics_events policies
create policy "Public insert analytics events" on public.analytics_events
  for insert with check (true);

create policy "Admin manage analytics events" on public.analytics_events
  for all using (public.is_admin());

-- cookie_consents policies
create policy "Public insert cookie consent" on public.cookie_consents
  for insert with check (true);

create policy "Admin manage cookie consents" on public.cookie_consents
  for all using (public.is_admin());

-- notifications policies
create policy "User access notifications" on public.notifications
  for select using (user_id = auth.uid() or public.is_admin());

create policy "User edit own notifications" on public.notifications
  for update using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

create policy "Admin insert notifications" on public.notifications
  for insert with check (public.is_admin());

-- settings policies
create policy "Allow public select settings" on public.settings
  for select using (true);

create policy "Admin manage settings" on public.settings
  for all using (public.is_admin());

-- integration_logs policies
create policy "Admin manage integration logs" on public.integration_logs
  for all using (public.is_admin());

-- catalogue_downloads policies
create policy "Public insert catalogue downloads" on public.catalogue_downloads
  for insert with check (true);

create policy "Admin manage catalogue downloads" on public.catalogue_downloads
  for all using (public.is_admin());


-- ==========================================
-- 4. DB TRIGGERS & PROFILES AUTO-CREATION
-- ==========================================

-- Automatically create a profile when a new user signs up in auth
create or replace function public.handle_new_user()
returns trigger security definer set search_path = public as $$
declare
  default_role text := 'client';
  user_phone text := new.phone;
begin
  -- Check metadata for default overrides
  if new.raw_user_meta_data ? 'role' then
    default_role := new.raw_user_meta_data->>'role';
  end if;

  insert into public.profiles (id, name, email, phone, role, status)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.email,
    user_phone,
    default_role,
    'active'
  );
  return new;
end;
$$ language plpgsql;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- ==========================================
-- 5. PERFORMANCE INDEXES
-- ==========================================
create index if not exists leads_created_at_idx on public.leads (created_at desc);
create index if not exists leads_stage_idx on public.leads (stage);
create index if not exists leads_city_idx on public.leads (city);
create index if not exists leads_source_idx on public.leads (source);
create index if not exists leads_next_follow_up_at_idx on public.leads (next_follow_up_at desc);
create index if not exists products_slug_idx on public.products (slug);
create index if not exists projects_slug_idx on public.projects (slug);
create index if not exists blog_posts_slug_idx on public.blog_posts (slug);
create index if not exists blog_posts_status_idx on public.blog_posts (status);
create index if not exists analytics_events_session_idx on public.analytics_events (session_id);


-- ==========================================
-- 6. INITIAL SEED DATA
-- ==========================================

-- Seed default settings
insert into public.settings (key, value) values
('business_info', '{
  "name": "NicWin Windows & Door Systems",
  "phone": "+919234233892",
  "whatsapp": "+919234233892",
  "email": "info@nicwinsystems.com",
  "address_deoghar": "NicWin Factory, Industrial Area, Deoghar, Jharkhand - 814112",
  "address_jamui": "NicWin Branch Office, Jamui, Bihar - 811307",
  "service_area": "Dhanbad, Jamui, Deoghar, Bihar, Jharkhand"
}'::jsonb),
('seo_defaults', '{
  "title": "NicWin Systems | Premium uPVC & Aluminium Windows & Doors",
  "description": "Bihar-Jharkhand''s most trusted direct manufacturer of uPVC doors, uPVC windows, aluminium system doors/windows, and exterior security steel doors.",
  "og_image": ""
}'::jsonb),
('analytics_settings', '{
  "ga4_id": "",
  "gtm_id": "",
  "clarity_id": "",
  "meta_pixel_id": "",
  "google_ads_id": ""
}'::jsonb),
('integration_settings', '{
  "whatsapp_provider": "WATI",
  "whatsapp_api_key": "",
  "whatsapp_sender_id": "",
  "sms_provider": "MSG91",
  "sms_api_key": "",
  "email_provider": "SMTP",
  "smtp_host": "",
  "smtp_port": 587,
  "smtp_user": "",
  "smtp_pass": ""
}'::jsonb)
on conflict (key) do nothing;

-- Seed Product Categories
insert into public.categories (id, name, slug, type, sort_order, is_active) values
('c1000000-0000-0000-0000-000000000001', 'uPVC Windows', 'upvc-windows', 'window', 1, true),
('c1000000-0000-0000-0000-000000000002', 'uPVC Doors', 'upvc-doors', 'door', 2, true),
('c1000000-0000-0000-0000-000000000003', 'Aluminium Windows & Doors', 'aluminium-windows-doors', 'other', 3, true),
('c1000000-0000-0000-0000-000000000004', 'Steel Doors', 'steel-doors', 'door', 4, true),
('c1000000-0000-0000-0000-000000000005', 'Colours & Finishes', 'colours-finishes', 'other', 5, true)
on conflict (slug) do nothing;
