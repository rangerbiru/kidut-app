-- Foto profil anggota (2026-12-25).
-- Foto disimpan di bucket Storage "avatars" dengan path <household_id>/<member_id>-<waktu>.jpg.
-- Bucket publik supaya foto bisa tampil dan tersimpan di cache HP tanpa token; nama berkasnya memuat UUID
-- yang tidak bisa ditebak. Hanya anggota rumah tangga itu yang boleh mengunggah atau menghapus.

alter table public.members add column if not exists avatar_url text;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 3145728, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy avatars_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'avatars' and public.is_household_member(((storage.foldername(name))[1])::uuid));

create policy avatars_update on storage.objects
  for update to authenticated
  using (bucket_id = 'avatars' and public.is_household_member(((storage.foldername(name))[1])::uuid));

create policy avatars_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'avatars' and public.is_household_member(((storage.foldername(name))[1])::uuid));
