-- Run this once in the Supabase SQL Editor.
-- Safe to re-run: every schema change uses IF NOT EXISTS.

alter table public.clinic_settings
  add column if not exists emergency_phone text,
  add column if not exists emergency_24x7 boolean not null default false,
  add column if not exists appointment_phone text,
  add column if not exists landline text,
  add column if not exists whatsapp_number text,
  add column if not exists email text,
  add column if not exists address text,
  add column if not exists city text,
  add column if not exists google_maps_link text,
  add column if not exists google_maps_embed_url text,
  add column if not exists opd_hours text,
  add column if not exists saturday_hours text,
  add column if not exists ambulance_phone text,
  add column if not exists pharmacy_24x7 boolean not null default false,
  add column if not exists lab_hours text,
  add column if not exists facebook_url text,
  add column if not exists instagram_url text,
  add column if not exists tiktok_url text,
  add column if not exists youtube_url text;

insert into public.clinic_settings (
  id, clinic_name, phone, appointment_phone, whatsapp_number, email
)
values (
  1,
  'Suvida Medix',
  '+977 974-3622500',
  '+977 974-3622500',
  '+977 974-3622500',
  'suvidamedix@gmail.com'
)
on conflict (id) do update set
  phone = '+977 974-3622500',
  appointment_phone = '+977 974-3622500',
  whatsapp_number = '+977 974-3622500',
  email = 'suvidamedix@gmail.com';

-- Preserve the existing admin write policy. This only ensures public reads remain available.
alter table public.clinic_settings enable row level security;
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'clinic_settings'
      and policyname = 'clinic_settings_public_read'
  ) then
    create policy clinic_settings_public_read
      on public.clinic_settings for select
      to anon, authenticated using (true);
  end if;
end $$;
