-- Jalankan sekali di Supabase: menu SQL Editor, tempel semua isi file ini, lalu Run.
-- Aman dijalankan ulang; soal yang sudah ada tidak terhapus.

create table if not exists public.soal (
  id        text primary key default gen_random_uuid()::text,
  praktikum text not null check (praktikum in ('saraf','visus','kulit')),
  urutan    double precision not null default 0,
  aktif     boolean not null default true,
  isi       jsonb not null check (isi ?& array['i','q','s'] and (isi ? 'o' or isi ? 'k')),
  diubah    timestamptz not null default now()
);

-- Daftar akun yang boleh mengelola soal. Hanya bisa diisi lewat dashboard Supabase.
create table if not exists public.admin (
  user_id uuid primary key references auth.users (id) on delete cascade
);

create or replace function public.adalah_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admin where user_id = auth.uid()) $$;

revoke all on function public.adalah_admin() from public, anon;
grant execute on function public.adalah_admin() to authenticated;

alter table public.soal  enable row level security;
alter table public.admin enable row level security;

revoke all on public.soal, public.admin from anon, authenticated;
grant select on public.soal to anon;
grant select, insert, update, delete on public.soal to authenticated;

-- Semua orang boleh membaca soal yang ditampilkan. Hanya admin yang boleh melihat draf dan mengubah soal.
drop policy if exists "baca soal aktif" on public.soal;
create policy "baca soal aktif" on public.soal for select to anon, authenticated using (aktif);
drop policy if exists "admin kelola soal" on public.soal;
create policy "admin kelola soal" on public.soal for all to authenticated
  using ((select public.adalah_admin())) with check ((select public.adalah_admin()));

-- Tempat foto preparat: bisa dilihat semua orang, hanya admin yang bisa mengunggah dan menghapus.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('foto', 'foto', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

drop policy if exists "admin kelola foto" on storage.objects;
create policy "admin kelola foto" on storage.objects for all to authenticated
  using (bucket_id = 'foto' and (select public.adalah_admin()))
  with check (bucket_id = 'foto' and (select public.adalah_admin()));
