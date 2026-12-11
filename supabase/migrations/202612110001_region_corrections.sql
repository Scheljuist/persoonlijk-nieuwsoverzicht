-- Handmatige regiocorrecties voor Scheljuist Media Inc.
-- Elke aangemelde gebruiker kan alleen eigen correcties lezen en aanpassen.
create table if not exists public.region_corrections (
  canonical_url text primary key check (canonical_url ~ '^https?://'),
  title text not null default '',
  source text not null default '',
  published_at timestamptz,
  excerpt text not null default '',
  regions text[] not null default '{}',
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  updated_at timestamptz not null default now(),
  constraint region_corrections_allowed_regions check (
    regions <@ array[
      'belgium','europe','northAmerica','asia','southAmerica',
      'middleEast','africa','oceania','world'
    ]::text[]
  )
);

create index if not exists region_corrections_owner_updated_idx
  on public.region_corrections (owner_id, updated_at desc);

alter table public.region_corrections enable row level security;

revoke all on public.region_corrections from anon, public;
grant select, insert, update, delete on public.region_corrections to authenticated;

create or replace function public.touch_region_corrections_updated_at()
returns trigger
language plpgsql
set search_path = ''
as 'begin new.updated_at = now(); return new; end';

drop trigger if exists region_corrections_updated_at on public.region_corrections;
create trigger region_corrections_updated_at
  before update on public.region_corrections
  for each row execute function public.touch_region_corrections_updated_at();

drop policy if exists "Read own region corrections" on public.region_corrections;
create policy "Read own region corrections"
  on public.region_corrections for select to authenticated
  using (auth.uid() = owner_id);

drop policy if exists "Insert own region corrections" on public.region_corrections;
create policy "Insert own region corrections"
  on public.region_corrections for insert to authenticated
  with check (auth.uid() = owner_id);

drop policy if exists "Update own region corrections" on public.region_corrections;
create policy "Update own region corrections"
  on public.region_corrections for update to authenticated
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

drop policy if exists "Delete own region corrections" on public.region_corrections;
create policy "Delete own region corrections"
  on public.region_corrections for delete to authenticated
  using (auth.uid() = owner_id);
