-- Run this once in Supabase Dashboard -> SQL Editor -> New query.
-- Adds every column used by the admin doctor editor and scopes writes to the
-- configured Suvida Medix admin account.

alter table public.doctors
  add column if not exists name text not null default '',
  add column if not exists title text not null default '',
  add column if not exists department text not null default '',
  add column if not exists description text,
  add column if not exists photo_url text,
  add column if not exists display_order integer not null default 0,
  add column if not exists is_active boolean not null default true,
  add column if not exists available_days text not null default 'Sun-Fri',
  add column if not exists start_time time,
  add column if not exists end_time time,
  add column if not exists slot_minutes integer not null default 15,
  add column if not exists max_patients_per_slot integer not null default 1,
  add column if not exists slug text,
  add column if not exists gender text,
  add column if not exists qualifications text,
  add column if not exists experience_years integer,
  add column if not exists nmc_number text,
  add column if not exists languages text,
  add column if not exists about text,
  add column if not exists education jsonb not null default '[]'::jsonb,
  add column if not exists expertise jsonb not null default '[]'::jsonb,
  add column if not exists consultation_fee numeric,
  add column if not exists opd_note text,
  add column if not exists is_featured boolean not null default false,
  add column if not exists is_available boolean not null default true;

create unique index if not exists doctors_slug_unique
  on public.doctors (slug)
  where slug is not null;

alter table public.doctors enable row level security;

drop policy if exists "Admin manage doctors" on public.doctors;
drop policy if exists "Public can read active doctors" on public.doctors;

create policy "Public can read active doctors"
  on public.doctors for select
  to anon, authenticated
  using (
    is_active = true
    or lower(auth.jwt() ->> 'email') = 'suvidamedix@gmail.com'
  );

create policy "Admin manage doctors"
  on public.doctors for all
  to authenticated
  using (lower(auth.jwt() ->> 'email') = 'suvidamedix@gmail.com')
  with check (lower(auth.jwt() ->> 'email') = 'suvidamedix@gmail.com');

-- The existing "images" bucket is used by the admin's doctor photo uploader.
insert into storage.buckets (id, name, public)
values ('images', 'images', true)
on conflict (id) do update set public = excluded.public;

drop policy if exists "Authenticated users can upload images" on storage.objects;
drop policy if exists "Authenticated users can update images" on storage.objects;
drop policy if exists "Authenticated users can delete images" on storage.objects;

create policy "Authenticated users can upload images"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'images'
    and lower(auth.jwt() ->> 'email') = 'suvidamedix@gmail.com'
  );

create policy "Authenticated users can update images"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'images'
    and lower(auth.jwt() ->> 'email') = 'suvidamedix@gmail.com'
  )
  with check (
    bucket_id = 'images'
    and lower(auth.jwt() ->> 'email') = 'suvidamedix@gmail.com'
  );

create policy "Authenticated users can delete images"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'images'
    and lower(auth.jwt() ->> 'email') = 'suvidamedix@gmail.com'
  );
