-- Safe feature cards migration for Suvida Medix.
create table if not exists public.feature_cards (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  image_url text,
  link text not null default '#booking',
  display_order integer not null default 0,
  is_active boolean not null default true
);

alter table public.feature_cards enable row level security;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'feature_cards' and policyname = 'Public can read active feature cards') then
    create policy "Public can read active feature cards" on public.feature_cards for select to anon, authenticated using (is_active = true or (auth.jwt() ->> 'email') = 'suvidamedix@gmail.com');
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'feature_cards' and policyname = 'Admin manage feature cards') then
    create policy "Admin manage feature cards" on public.feature_cards for all to authenticated using ((auth.jwt() ->> 'email') = 'suvidamedix@gmail.com') with check ((auth.jwt() ->> 'email') = 'suvidamedix@gmail.com');
  end if;
end $$;

alter table public.site_settings add column if not exists features_heading text;
alter table public.site_settings add column if not exists features_subtext text;

update public.site_settings
set features_heading = coalesce(features_heading, E'Everything you need for\nBetter health—in one place.'),
    features_subtext = coalesce(features_subtext, 'Healthcare shouldn’t require visiting multiple clinics, repeating your medical history, or waiting weeks for answers. Suvida connects specialists, diagnostics, and follow-up care into one coordinated experience.');

insert into public.feature_cards (title, description, image_url, link, display_order, is_active)
select * from (values
  ('Comprehensive Care', 'From preventive medicine to advanced specialist consultations.', '/images/features/comprehensive-care.jpg', '#specialties', 0, true),
  ('Collaborative Doctors', 'Specialists work together to build complete treatment plans.', '/images/features/collaborative-doctors.jpg', '#doctors', 1, true),
  ('Modern Diagnostics', 'Fast laboratory testing and digital imaging with quick reporting.', null, '#booking', 2, true),
  ('Convenient Scheduling', 'Book online, choose your physician, and manage appointments easily.', '/images/features/convenient-scheduling.jpg', '#booking', 3, true)
) as seed(title, description, image_url, link, display_order, is_active)
where not exists (select 1 from public.feature_cards);
