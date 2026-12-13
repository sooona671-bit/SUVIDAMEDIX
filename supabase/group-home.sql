-- Run in Supabase Dashboard -> SQL Editor.
create table if not exists public.group_home_content (
  id smallint primary key default 1 check (id = 1),
  hero_headline text not null default 'Suvida Medix',
  hero_tagline text not null default 'Care and services for every step.',
  hero_subtext text not null default 'Discover connected healthcare, medical supply solutions and pharmacy services from the Suvida Medix group.',
  hero_image_url text not null default '/images/hero-main.jpg',
  divisions jsonb not null default '[]'::jsonb,
  contact_heading text not null default 'Contact us today',
  contact_phone text,
  contact_whatsapp text,
  contact_email text,
  updated_at timestamptz not null default now()
);

alter table public.group_home_content
  add column if not exists hero_headline text not null default 'Suvida Medix',
  add column if not exists hero_tagline text not null default 'Care and services for every step.',
  add column if not exists hero_subtext text not null default 'Discover connected healthcare, medical supply solutions and pharmacy services from the Suvida Medix group.',
  add column if not exists hero_image_url text not null default '/images/hero-main.jpg',
  add column if not exists divisions jsonb not null default '[]'::jsonb,
  add column if not exists contact_heading text not null default 'Contact us today',
  add column if not exists contact_phone text,
  add column if not exists contact_whatsapp text,
  add column if not exists contact_email text,
  add column if not exists updated_at timestamptz not null default now();

alter table public.group_home_content enable row level security;

drop policy if exists "Public can read group home content"
  on public.group_home_content;
drop policy if exists "Admins can manage group home content"
  on public.group_home_content;
drop policy if exists "Group home admins can insert"
  on public.group_home_content;
drop policy if exists "Group home admins can update"
  on public.group_home_content;
drop policy if exists "Group home admins can delete"
  on public.group_home_content;

create policy "Public can read group home content"
  on public.group_home_content
  for select
  to anon, authenticated
  using (true);

create policy "Group home admins can insert"
  on public.group_home_content
  for insert
  to authenticated
  with check (lower(auth.jwt() ->> 'email') = 'suvidamedix@gmail.com');

create policy "Group home admins can update"
  on public.group_home_content
  for update
  to authenticated
  using (lower(auth.jwt() ->> 'email') = 'suvidamedix@gmail.com')
  with check (lower(auth.jwt() ->> 'email') = 'suvidamedix@gmail.com');

create policy "Group home admins can delete"
  on public.group_home_content
  for delete
  to authenticated
  using (lower(auth.jwt() ->> 'email') = 'suvidamedix@gmail.com');

insert into public.group_home_content (
  id,
  hero_headline,
  hero_tagline,
  hero_subtext,
  hero_image_url,
  divisions,
  contact_heading,
  contact_phone,
  contact_whatsapp,
  contact_email
) values (
  1,
  'Suvida Medix',
  'Care and services for every step.',
  'Discover connected healthcare, medical supply solutions and pharmacy services from the Suvida Medix group.',
  '/images/hero-main.jpg',
  '[
    {"id":"hospital","title":"Hospital","description":"Quality care with modern facilities","image_url":"/images/hero-main.jpg","icon":"Hospital","link":"/hospital"},
    {"id":"medical-supplier","title":"Medical Supplier","description":"Reliable medical equipment supply","image_url":"","icon":"Truck","link":"/medical-supplier"},
    {"id":"pharmacy","title":"Pharmacy","description":"Genuine medicines and services","image_url":"","icon":"Pill","link":"/pharmacy"}
  ]'::jsonb,
  'Contact us today',
  null,
  null,
  null
)
on conflict (id) do nothing;

notify pgrst, 'reload schema';
