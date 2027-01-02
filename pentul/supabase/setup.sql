-- Jalankan sekali di Supabase: SQL Editor, tempel semua isi file ini, lalu Run. Aman dijalankan ulang.
create table if not exists public.pentul_foto (
  id     text primary key,
  urutan double precision not null default 0,
  aktif  boolean not null default true,
  isi    jsonb not null check (isi ?& array['p','judul','src','pins']),
  diubah timestamptz not null default now()
);

-- Akun yang boleh mengelola soal. Hanya bisa diisi lewat dashboard Supabase.
create table if not exists public.admin (
  user_id uuid primary key references auth.users (id) on delete cascade
);
create or replace function public.adalah_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admin where user_id = auth.uid()) $$;
revoke all on function public.adalah_admin() from public, anon;
grant execute on function public.adalah_admin() to authenticated;

alter table public.pentul_foto enable row level security;
alter table public.admin enable row level security;
revoke all on public.pentul_foto, public.admin from anon, authenticated;
grant select on public.pentul_foto to anon;
grant select, insert, update, delete on public.pentul_foto to authenticated;

-- Semua orang boleh membaca foto yang ditampilkan. Hanya admin yang boleh melihat draf dan mengubah.
drop policy if exists "baca foto aktif" on public.pentul_foto;
create policy "baca foto aktif" on public.pentul_foto for select to anon, authenticated using (aktif);
drop policy if exists "admin kelola pentul" on public.pentul_foto;
create policy "admin kelola pentul" on public.pentul_foto for all to authenticated
  using ((select public.adalah_admin())) with check ((select public.adalah_admin()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('pentul', 'pentul', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;
drop policy if exists "admin kelola foto pentul" on storage.objects;
create policy "admin kelola foto pentul" on storage.objects for all to authenticated
  using (bucket_id = 'pentul' and (select public.adalah_admin()))
  with check (bucket_id = 'pentul' and (select public.adalah_admin()));
