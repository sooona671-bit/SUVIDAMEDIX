-- Safe hero slider migration for Suvida Medix.
create table if not exists public.hero_slides (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  image_type text not null default 'cutout_png' check (image_type in ('full_photo', 'cutout_png')),
  small_label text not null default 'MULTI-SPECIALTY MEDICAL CLINIC',
  headline text not null,
  subtext text,
  button_text text not null default 'BOOK AN APPOINTMENT',
  button_link text not null default '#booking',
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.hero_slides enable row level security;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'hero_slides' and policyname = 'Public can read active hero slides') then
    create policy "Public can read active hero slides" on public.hero_slides for select to anon, authenticated using (is_active = true or (auth.jwt() ->> 'email') = 'suvidamedix@gmail.com');
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'hero_slides' and policyname = 'Admin manage hero slides') then
    create policy "Admin manage hero slides" on public.hero_slides for all to authenticated using ((auth.jwt() ->> 'email') = 'suvidamedix@gmail.com') with check ((auth.jwt() ->> 'email') = 'suvidamedix@gmail.com');
  end if;
end $$;

insert into public.hero_slides (image_url, image_type, small_label, headline, subtext, button_text, button_link, display_order, is_active)
select '/images/hero-main.jpg', 'full_photo', 'MULTI-SPECIALTY MEDICAL CLINIC', E'HEALTHCARE\nDESIGNED\nAROUND YOU', 'From routine checkups to specialized treatment, Suvida Medix brings experienced physicians across multiple medical specialties together under one roof—making expert care easier, faster, and more connected.', 'BOOK AN APPOINTMENT', '#booking', 0, true
where not exists (select 1 from public.hero_slides);

update public.hero_slides
set image_url = '/images/hero-main.jpg', image_type = 'full_photo'
where image_url = '/images/hero-doctors.png';
