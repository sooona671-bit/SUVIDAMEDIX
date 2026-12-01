-- Suvida Medix booking-system upgrade.
-- Run this entire file once in Supabase Dashboard -> SQL Editor -> New query.
-- This migration is additive and does not drop or alter existing RLS policies.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Appointment fields and booking-code generation
-- ---------------------------------------------------------------------------

alter table public.appointments add column if not exists booking_code text;
alter table public.appointments add column if not exists email text;
alter table public.appointments add column if not exists doctor_id uuid;
alter table public.appointments add column if not exists preferred_time time;
alter table public.appointments add column if not exists confirmed_date date;
alter table public.appointments add column if not exists confirmed_time time;
alter table public.appointments add column if not exists admin_notes text;
alter table public.appointments add column if not exists cancel_reason text;
alter table public.appointments add column if not exists updated_at timestamptz not null default now();

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'appointments_doctor_id_fkey'
      and conrelid = 'public.appointments'::regclass
  ) then
    alter table public.appointments
      add constraint appointments_doctor_id_fkey
      foreign key (doctor_id) references public.doctors(id) on delete set null;
  end if;
end;
$$;

create or replace function public.generate_booking_code()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  candidate text;
begin
  loop
    candidate := 'SM-' || lpad((floor(random() * 9000) + 1000)::int::text, 4, '0');
    exit when not exists (
      select 1 from public.appointments where booking_code = candidate
    );
  end loop;
  return candidate;
end;
$$;

update public.appointments
set booking_code = 'SM-' || lpad(row_number::text, 4, '0')
from (
  select id, row_number() over (order by created_at, id) as row_number
  from public.appointments
  where booking_code is null
) existing
where public.appointments.id = existing.id;

alter table public.appointments
  alter column booking_code set default public.generate_booking_code();

create unique index if not exists appointments_booking_code_unique
  on public.appointments (booking_code);

create or replace function public.set_appointment_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists appointments_set_updated_at on public.appointments;
create trigger appointments_set_updated_at
before update on public.appointments
for each row execute function public.set_appointment_updated_at();

-- ---------------------------------------------------------------------------
-- Doctor availability
-- ---------------------------------------------------------------------------

alter table public.doctors add column if not exists available_days text not null default 'Sun-Fri';
alter table public.doctors add column if not exists start_time time;
alter table public.doctors add column if not exists end_time time;
alter table public.doctors add column if not exists slot_minutes integer not null default 15;
alter table public.doctors add column if not exists max_patients_per_slot integer not null default 1;

-- ---------------------------------------------------------------------------
-- Clinic-wide settings and holidays
-- ---------------------------------------------------------------------------

create table if not exists public.clinic_settings (
  id integer primary key default 1 check (id = 1),
  clinic_name text,
  phone text,
  whatsapp_number text,
  email text,
  address text,
  opening_hours text,
  facebook_url text,
  instagram_url text,
  tiktok_url text,
  booking_open boolean not null default true,
  updated_at timestamptz not null default now()
);

insert into public.clinic_settings (id)
values (1)
on conflict (id) do nothing;

create table if not exists public.closed_dates (
  id uuid primary key default gen_random_uuid(),
  closed_date date not null,
  reason text,
  created_at timestamptz not null default now(),
  unique (closed_date)
);

alter table public.clinic_settings enable row level security;
alter table public.closed_dates enable row level security;

-- Public pages may read non-sensitive clinic settings and holiday dates.
do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'clinic_settings' and policyname = 'Public can read clinic settings') then
    create policy "Public can read clinic settings" on public.clinic_settings for select to anon, authenticated using (true);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'closed_dates' and policyname = 'Public can read closed dates') then
    create policy "Public can read closed dates" on public.closed_dates for select to anon, authenticated using (true);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'clinic_settings' and policyname = 'Admin manage clinic settings') then
    create policy "Admin manage clinic settings" on public.clinic_settings for all to authenticated using ((auth.jwt() ->> 'email') = 'suvidamedix@gmail.com') with check ((auth.jwt() ->> 'email') = 'suvidamedix@gmail.com');
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'closed_dates' and policyname = 'Admin manage closed dates') then
    create policy "Admin manage closed dates" on public.closed_dates for all to authenticated using ((auth.jwt() ->> 'email') = 'suvidamedix@gmail.com') with check ((auth.jwt() ->> 'email') = 'suvidamedix@gmail.com');
  end if;
end;
$$;

-- ---------------------------------------------------------------------------
-- Safe anonymous status lookup: exact booking code AND phone are required.
-- ---------------------------------------------------------------------------

drop function if exists public.get_booking_status(text, text);
create or replace function public.get_booking_status(p_code text, p_phone text)
returns table (
  status text,
  booking_code text,
  full_name text,
  specialty text,
  preferred_date date,
  preferred_time time,
  doctor_name text,
  doctor_photo_url text,
  confirmed_date date,
  confirmed_time time,
  cancel_reason text
)
language sql
security definer
set search_path = public
as $$
  select
    a.status,
    a.booking_code,
    a.full_name,
    a.specialty,
    a.preferred_date,
    a.preferred_time,
    d.name,
    d.photo_url,
    a.confirmed_date,
    a.confirmed_time,
    a.cancel_reason
  from public.appointments a
  left join public.doctors d on d.id = a.doctor_id
  where upper(trim(a.booking_code)) = upper(trim(p_code))
    and regexp_replace(
      regexp_replace(coalesce(a.phone, ''), '\D', '', 'g'),
      '^977',
      ''
    ) = regexp_replace(
      regexp_replace(coalesce(p_phone, ''), '\D', '', 'g'),
      '^977',
      ''
    )
  limit 1;
$$;

revoke all on function public.get_booking_status(text, text) from public;
grant execute on function public.get_booking_status(text, text) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Returns only full time slots for a doctor/date; no patient data is exposed.
-- ---------------------------------------------------------------------------

create or replace function public.get_booked_slots(p_doctor_id uuid, p_date date)
returns table (
  preferred_time time,
  booked_count bigint
)
language sql
security definer
set search_path = public
as $$
  select a.preferred_time, count(*) as booked_count
  from public.appointments a
  join public.doctors d on d.id = a.doctor_id
  where a.doctor_id = p_doctor_id
    and a.preferred_date = p_date
    and a.preferred_time is not null
    and a.status <> 'cancelled'
  group by a.preferred_time, d.max_patients_per_slot
  having count(*) >= coalesce(d.max_patients_per_slot, 1)
  order by a.preferred_time;
$$;

revoke all on function public.get_booked_slots(uuid, date) from public;
grant execute on function public.get_booked_slots(uuid, date) to anon, authenticated;
