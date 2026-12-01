-- Run in Supabase SQL Editor to enable detailed booking-status results.
drop function if exists public.get_booking_status(text, text);

create function public.get_booking_status(p_code text, p_phone text)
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
