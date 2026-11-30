-- Run this once in the Supabase SQL Editor.
-- Adds editable About Us content to the existing clinic settings row.

alter table public.clinic_settings
  add column if not exists about_heading text not null default 'Trusted care for every member of your family',
  add column if not exists about_paragraph text not null default 'Suvida Medix is a multi-specialty medical clinic that brings experienced doctors, modern diagnostics and caring staff together under one roof. From routine check-ups to specialist consultations, we make quality healthcare simple, affordable and close to home, so you and your family never have to run from one clinic to another.',
  add column if not exists about_mission text not null default 'To provide honest, compassionate and high-quality healthcare that every family can trust and afford.',
  add column if not exists about_vision text not null default 'To be the most trusted neighborhood clinic, known for caring doctors, accurate diagnosis and a smooth patient experience.',
  add column if not exists about_why_items jsonb not null default
    '[
      {"title":"Experienced specialists","description":"Many departments under one roof."},
      {"title":"Modern lab & diagnostics","description":"Accurate reports, fast results."},
      {"title":"Easy appointments","description":"Book online, by phone or on WhatsApp."},
      {"title":"Patient-first care","description":"We listen, explain and care."},
      {"title":"Transparent pricing","description":"No hidden charges."},
      {"title":"Care for all ages","description":"From newborns to seniors."}
    ]'::jsonb,
  add column if not exists about_photo_url text not null default '/images/about-team.jpg';

alter table public.clinic_settings enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'clinic_settings'
      and policyname = 'Public can read clinic settings'
  ) then
    create policy "Public can read clinic settings"
      on public.clinic_settings for select
      to anon, authenticated using (true);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'clinic_settings'
      and policyname = 'Admin manage clinic settings'
  ) then
    create policy "Admin manage clinic settings"
      on public.clinic_settings for all
      to authenticated
      using ((auth.jwt() ->> 'email') = 'suvidamedix@gmail.com')
      with check ((auth.jwt() ->> 'email') = 'suvidamedix@gmail.com');
  end if;
end $$;
