create extension if not exists pgcrypto;

create table if not exists public.pets (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  photo_url text,
  created_at timestamptz not null default now(),
  archived_at timestamptz
);

create table if not exists public.weight_records (
  id uuid primary key default gen_random_uuid(),
  pet_id uuid not null references public.pets(id) on delete cascade,
  recorded_on date not null,
  weight numeric(6, 2) not null check (weight > 0),
  note text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists pets_created_at_idx on public.pets (created_at desc);
create index if not exists pets_archived_at_idx on public.pets (archived_at);
create index if not exists weight_records_pet_id_recorded_on_idx
  on public.weight_records (pet_id, recorded_on desc);
create index if not exists weight_records_recorded_on_idx
  on public.weight_records (recorded_on desc);

alter table public.pets enable row level security;
alter table public.weight_records enable row level security;

drop policy if exists "Public can read pets" on public.pets;
drop policy if exists "Public can insert pets" on public.pets;
drop policy if exists "Public can update pets" on public.pets;
drop policy if exists "Public can delete pets" on public.pets;
drop policy if exists "Public can read weight records" on public.weight_records;
drop policy if exists "Public can insert weight records" on public.weight_records;
drop policy if exists "Public can update weight records" on public.weight_records;
drop policy if exists "Public can delete weight records" on public.weight_records;

create policy "Public can read pets"
  on public.pets
  for select
  to anon, authenticated
  using (true);

create policy "Public can insert pets"
  on public.pets
  for insert
  to anon, authenticated
  with check (true);

create policy "Public can update pets"
  on public.pets
  for update
  to anon, authenticated
  using (true)
  with check (true);

create policy "Public can delete pets"
  on public.pets
  for delete
  to anon, authenticated
  using (true);

create policy "Public can read weight records"
  on public.weight_records
  for select
  to anon, authenticated
  using (true);

create policy "Public can insert weight records"
  on public.weight_records
  for insert
  to anon, authenticated
  with check (true);

create policy "Public can update weight records"
  on public.weight_records
  for update
  to anon, authenticated
  using (true)
  with check (true);

create policy "Public can delete weight records"
  on public.weight_records
  for delete
  to anon, authenticated
  using (true);

insert into storage.buckets (id, name, public)
values ('pet-avatars', 'pet-avatars', true)
on conflict (id) do update
set name = excluded.name,
    public = excluded.public;

drop policy if exists "Public can read pet avatars" on storage.objects;
drop policy if exists "Public can upload pet avatars" on storage.objects;
drop policy if exists "Public can update pet avatars" on storage.objects;
drop policy if exists "Public can delete pet avatars" on storage.objects;

create policy "Public can read pet avatars"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'pet-avatars');

create policy "Public can upload pet avatars"
  on storage.objects
  for insert
  to anon, authenticated
  with check (bucket_id = 'pet-avatars');

create policy "Public can update pet avatars"
  on storage.objects
  for update
  to anon, authenticated
  using (bucket_id = 'pet-avatars')
  with check (bucket_id = 'pet-avatars');

create policy "Public can delete pet avatars"
  on storage.objects
  for delete
  to anon, authenticated
  using (bucket_id = 'pet-avatars');
