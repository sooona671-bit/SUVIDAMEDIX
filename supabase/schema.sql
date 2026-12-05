-- Run this file in Supabase Dashboard → SQL Editor → New query.

create extension if not exists "pgcrypto";

create table if not exists public.doctors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  title text not null,
  department text not null,
  description text,
  photo_url text,
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.specialties (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  subtitle text,
  icon text,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.locations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  address text,
  hours text,
  phone text,
  email text,
  created_at timestamptz not null default now()
);

create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text not null,
  specialty text not null,
  preferred_date date not null,
  notes text,
  status text not null default 'new',
  created_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  id uuid primary key default gen_random_uuid(),
  hero_label text,
  hero_headline text,
  hero_subtext text,
  hero_image_url text,
  stat_1_value text,
  stat_1_label text,
  stat_2_value text,
  stat_2_label text,
  stat_3_value text,
  stat_3_label text,
  stat_4_value text,
  stat_4_label text,
  updated_at timestamptz not null default now()
);

alter table public.doctors enable row level security;
alter table public.specialties enable row level security;
alter table public.locations enable row level security;
alter table public.appointments enable row level security;
alter table public.site_settings enable row level security;

create policy "Public can read active doctors" on public.doctors for select to anon, authenticated using (is_active = true or lower(auth.jwt() ->> 'email') = 'suvidamedix@gmail.com');
create policy "Public can read specialties" on public.specialties for select to anon, authenticated using (true);
create policy "Public can read locations" on public.locations for select to anon, authenticated using (true);
create policy "Public can read site settings" on public.site_settings for select to anon, authenticated using (true);
create policy "Public can create appointments" on public.appointments for insert to anon, authenticated with check (true);

insert into storage.buckets (id, name, public)
values ('images', 'images', true)
on conflict (id) do update set public = excluded.public;

create policy "Public can view images" on storage.objects for select to anon, authenticated
using (bucket_id = 'images');
create policy "Authenticated users can upload images" on storage.objects for insert to authenticated
with check (bucket_id = 'images');
create policy "Authenticated users can update images" on storage.objects for update to authenticated
using (bucket_id = 'images') with check (bucket_id = 'images');
create policy "Authenticated users can delete images" on storage.objects for delete to authenticated
using (bucket_id = 'images');

-- Sample content matching the exported Stitch design.
insert into public.site_settings (
  id, hero_label, hero_headline, hero_subtext, hero_image_url,
  stat_1_value, stat_1_label, stat_2_value, stat_2_label,
  stat_3_value, stat_3_label, stat_4_value, stat_4_label
) values (
  '00000000-0000-0000-0000-000000000001',
  'YOUR FAMILY''S HEALTH PARTNER',
  E'CARE THAT\nFEELS LIKE\nFAMILY',
  'At Suvida Medix, every patient is treated like one of our own. Experienced doctors, honest advice and modern care, all under one roof and always close to home.',
  '/images/hero-doctors.png',
  '20K+', 'Patients Served Successfully',
  '30+', 'Board-Certified Specialists',
  '18', 'Medical Departments',
  '4.9/5', 'Average Patient Satisfaction'
 ) on conflict (id) do update set
  hero_label = excluded.hero_label,
  hero_headline = excluded.hero_headline, hero_subtext = excluded.hero_subtext,
  hero_image_url = excluded.hero_image_url, stat_1_value = excluded.stat_1_value,
  stat_1_label = excluded.stat_1_label, stat_2_value = excluded.stat_2_value,
  stat_2_label = excluded.stat_2_label, stat_3_value = excluded.stat_3_value,
  stat_3_label = excluded.stat_3_label, stat_4_value = excluded.stat_4_value,
  stat_4_label = excluded.stat_4_label, updated_at = now();

insert into public.doctors (id, name, title, department, description, photo_url, display_order, is_active) values
('00000000-0000-0000-0000-000000000101', 'Dr. Robert Hayes, MD', 'Chief of Internal Medicine', 'Internal Medicine', 'Over 18 years of clinical leadership in complex adult diagnostics and preventive wellness.', 'https://lh3.googleusercontent.com/aida-public/AB6AXuCNz8p6jXvYoNykcGUCu6S-t3RRgczfvPi6tXJcA1OgSu2cEh3NBtLKB2c7ekBgGZyPzRPPW3wjLoCw--U6Pnmn5zNE0cwvHWp-X0WbiIXMHoyczngAFvxkJFrMcuksfM0yn6cF30BW8jIFvUU0pcfcIMQd9mWvUh0RbKCKnmMFGWcRzdFELy2UMSGXwGHZkA8y4O9G3LT6IuleHjiEIdJQ5aDRHT5puKeSlJopz1R0', 1, true),
('00000000-0000-0000-0000-000000000102', 'Dr. Elena Vance, MD, FACC', 'Director of Cardiology', 'Cardiology', 'Fellow of the American College of Cardiology specializing in non-invasive cardiac imaging.', 'https://lh3.googleusercontent.com/aida-public/AB6AXuD3z4QgVmYYqvRRQWf77SsrtuLRbPAkRu-4Q5uujznotx67M0KcdVhRB29Ws5aUhUiGEf16hqNoQdKNbd7_Uy91KnqWrT2F7AdgfBHg068rdDwduqMV3xlpxOTy8y3JuxfeR5PF9AsJ45SVO78_bgJkbg1Zo4ZEt3VDp84BhMjp3VSPOxTug_wlApiPua6hGtZ9SsWcAonsRJ7Rvwl8l40uPkODjRb7-FKIfKabHE04', 2, true),
('00000000-0000-0000-0000-000000000103', 'Dr. Sarah Lin, MD', 'Pediatric Medicine & Genetics', 'Pediatrics', 'Dedicated to child health milestones, preventative screening, and adolescent care.', 'https://lh3.googleusercontent.com/aida-public/AB6AXuDtc7Maolg_1tr--ETfhQCz_3h8R2v8QiIZKPwqmA6AczhGmnVSCtlXFoPJOEqLpg-q2ejbAoFf3wyBzjmVcH_igd8hlpOc7Lo1jwduvoFpnwdVHcOtuugZYqDg5xaJOP6tNB_oVqhQfQIVI36YQsF7fPWz_E5IjBkxDePinuvPQ1wEwSZk9BLCl2sVZact2Ew2wjExjN3SDSFve5q2PFTHf0XhpCVp6x47kchCmE5F', 3, true)
on conflict (id) do update set name = excluded.name, title = excluded.title, department = excluded.department, description = excluded.description, photo_url = excluded.photo_url, display_order = excluded.display_order, is_active = excluded.is_active;

insert into public.specialties (id, name, subtitle, icon, display_order) values
('00000000-0000-0000-0000-000000000201', 'Internal Medicine', 'Adult Primary Care', '🩺', 1),
('00000000-0000-0000-0000-000000000202', 'Family Medicine', 'Holistic All-Age Care', '👨‍👩‍👧', 2),
('00000000-0000-0000-0000-000000000203', 'Cardiology', 'Heart & Vascular', '🫀', 3),
('00000000-0000-0000-0000-000000000204', 'Orthopedics', 'Joint & Sports Medicine', '🦴', 4),
('00000000-0000-0000-0000-000000000205', 'Dermatology', 'Skin & Laser Health', '✨', 5),
('00000000-0000-0000-0000-000000000206', 'Pediatrics', 'Infant & Youth Care', '🧸', 6),
('00000000-0000-0000-0000-000000000207', 'Neurology', 'Brain & Nerve Health', '🧠', 7),
('00000000-0000-0000-0000-000000000208', 'Pathology & Imaging', 'Lab & Precision MRI', '🔬', 8)
on conflict (id) do update set name = excluded.name, subtitle = excluded.subtitle, icon = excluded.icon, display_order = excluded.display_order;

insert into public.locations (id, name, address, hours, phone, email) values
('00000000-0000-0000-0000-000000000301', 'Central Medical Pavilion', '742 Evergreen Healthcare Blvd, Suite 400', E'Monday – Friday: 7:30 AM – 8:00 PM\nSaturday: 8:00 AM – 4:00 PM', null, null),
('00000000-0000-0000-0000-000000000302', 'Westside Imaging & Lab Center', '1200 Horizon Way, Diagnostic Wing B', E'Monday – Saturday: 24/7 Diagnostics\nSunday: Walk-in Urgent Lab Open', null, null),
('00000000-0000-0000-0000-000000000303', 'Direct Coordination Desk', 'Questions about referrals or records?', null, '+1 (800) 492-MEDIX', 'concierge@suvidamedix.com')
on conflict (id) do update set name = excluded.name, address = excluded.address, hours = excluded.hours, phone = excluded.phone, email = excluded.email;
-- Admin (logged-in) full access
create policy "Admin manage doctors" on public.doctors
  for all to authenticated
  using (lower(auth.jwt() ->> 'email') = 'suvidamedix@gmail.com')
  with check (lower(auth.jwt() ->> 'email') = 'suvidamedix@gmail.com');

create policy "Admin manage specialties" on public.specialties
  for all to authenticated using (true) with check (true);

create policy "Admin manage locations" on public.locations
  for all to authenticated using (true) with check (true);

create policy "Admin manage site settings" on public.site_settings
  for all to authenticated using (true) with check (true);

create policy "Admin manage appointments" on public.appointments
  for all to authenticated using (true) with check (true);
