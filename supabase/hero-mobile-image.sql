-- Safe to re-run: adds an optional mobile hero image URL column.
alter table public.site_settings
  add column if not exists hero_mobile_image_url text;
