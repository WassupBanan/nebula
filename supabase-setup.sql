create table if not exists public.nebula_profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 profile jsonb not null default '{}'::jsonb,
 updated_at timestamptz not null default now()
);
alter table public.nebula_profiles enable row level security;

-- Table privileges are separate from RLS policies.
grant select on table public.nebula_profiles to anon, authenticated;
grant insert, update on table public.nebula_profiles to authenticated;

drop policy if exists "Public can read profile" on public.nebula_profiles;
create policy "Public can read profile" on public.nebula_profiles for select to anon,authenticated using (true);
drop policy if exists "Owner can insert profile" on public.nebula_profiles;
create policy "Owner can insert profile" on public.nebula_profiles for insert to authenticated with check (auth.uid()=id);
drop policy if exists "Owner can update profile" on public.nebula_profiles;
create policy "Owner can update profile" on public.nebula_profiles for update to authenticated using (auth.uid()=id) with check (auth.uid()=id);

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('nebula-assets','nebula-assets',true,52428800,array['image/jpeg','image/png','image/webp','image/gif','audio/mpeg','audio/mp4','audio/ogg','audio/wav'])
on conflict(id) do update set public=true;
drop policy if exists "Public can view Nebula assets" on storage.objects;
create policy "Public can view Nebula assets" on storage.objects for select to anon,authenticated using(bucket_id='nebula-assets');
drop policy if exists "Owner can upload Nebula assets" on storage.objects;
create policy "Owner can upload Nebula assets" on storage.objects for insert to authenticated with check(bucket_id='nebula-assets' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists "Owner can update Nebula assets" on storage.objects;
create policy "Owner can update Nebula assets" on storage.objects for update to authenticated using(bucket_id='nebula-assets' and (storage.foldername(name))[1]=auth.uid()::text) with check(bucket_id='nebula-assets' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists "Owner can delete Nebula assets" on storage.objects;
create policy "Owner can delete Nebula assets" on storage.objects for delete to authenticated using(bucket_id='nebula-assets' and (storage.foldername(name))[1]=auth.uid()::text);
