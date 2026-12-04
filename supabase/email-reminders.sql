-- Run once in Supabase Dashboard -> SQL Editor.
-- email_reminder_attempted_at is an atomic claim so overlapping cron runs
-- cannot send the same appointment reminder more than once.

alter table public.appointments
  add column if not exists email_reminder_attempted_at timestamptz;

alter table public.appointments
  add column if not exists email_reminder_sent_at timestamptz;

create index if not exists appointments_tomorrow_email_reminders_idx
  on public.appointments (confirmed_date)
  where status = 'confirmed'
    and email is not null
    and email <> ''
    and email_reminder_attempted_at is null;
