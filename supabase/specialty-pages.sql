alter table public.specialties
  add column if not exists slug text,
  add column if not exists description text,
  add column if not exists treats text[] not null default '{}'::text[];

create or replace function public.specialty_slugify(value text)
returns text
language sql
immutable
as $$
  select trim(both '-' from regexp_replace(lower(coalesce(value, '')), '[^a-z0-9]+', '-', 'g'));
$$;

do $$
declare
  specialty_row record;
  base_slug text;
  candidate text;
  suffix integer;
begin
  for specialty_row in
    select id, name
    from public.specialties
    where slug is null or btrim(slug) = ''
    order by name, id
  loop
    base_slug := coalesce(nullif(public.specialty_slugify(specialty_row.name), ''), 'specialty');
    candidate := base_slug;
    suffix := 1;
    while exists (
      select 1
      from public.specialties existing
      where existing.slug = candidate
        and existing.id is distinct from specialty_row.id
    ) loop
      suffix := suffix + 1;
      candidate := base_slug || '-' || suffix::text;
    end loop;
    update public.specialties
    set slug = candidate
    where id = specialty_row.id;
  end loop;
end;
$$;

update public.specialties
set description = case lower(name)
  when 'internal medicine' then 'Comprehensive evaluation and ongoing care for common adult health concerns and chronic conditions.'
  when 'family medicine' then 'Coordinated primary care for individuals and families through every stage of life.'
  when 'cardiology' then 'Assessment, prevention and treatment for heart and circulation concerns.'
  when 'orthopedics' then 'Care for bone, joint, muscle and mobility concerns, from assessment through recovery.'
  when 'dermatology' then 'Evaluation and treatment for skin, hair and nail conditions.'
  when 'pediatrics' then 'Preventive and specialized medical care for infants, children and adolescents.'
  when 'neurology' then 'Assessment and care for conditions affecting the brain, nerves and nervous system.'
  when 'pathology & imaging' then 'Diagnostic laboratory and imaging services to support accurate, timely care.'
  else 'Our team provides thoughtful assessment, clear guidance and coordinated care for patients and families.'
end
where description is null or btrim(description) = '';

alter table public.specialties
  alter column slug set not null;

create unique index if not exists specialties_slug_key
  on public.specialties (slug);

create or replace function public.set_specialty_slug()
returns trigger
language plpgsql
as $$
declare
  base_slug text;
  candidate text;
  suffix integer := 1;
begin
  base_slug := coalesce(
    nullif(public.specialty_slugify(coalesce(NEW.slug, NEW.name)), ''),
    'specialty'
  );
  candidate := base_slug;
  while exists (
    select 1
    from public.specialties existing
    where existing.slug = candidate
      and existing.id is distinct from NEW.id
  ) loop
    suffix := suffix + 1;
    candidate := base_slug || '-' || suffix::text;
  end loop;
  NEW.slug := candidate;
  return NEW;
end;
$$;

drop trigger if exists specialties_set_slug on public.specialties;
create trigger specialties_set_slug
before insert or update of name, slug on public.specialties
for each row
execute function public.set_specialty_slug();
