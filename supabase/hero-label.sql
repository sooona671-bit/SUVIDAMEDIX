alter table public.site_settings
  add column if not exists hero_label text;

update public.site_settings
set hero_label = 'YOUR FAMILY''S HEALTH PARTNER'
where hero_label is null;
