-- Rahasia pemicu push hanya di satu tempat: Vault 'kidut_push_secret'.
-- Edge Function notify-partner membacanya lewat fungsi ini (hanya service_role), jadi tidak perlu
-- salinan kedua di Edge Function Secrets yang bisa berbeda (penyebab 403).

create or replace function public.kidut_push_secret()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select btrim(decrypted_secret) from vault.decrypted_secrets where name = 'kidut_push_secret' limit 1;
$$;

revoke all on function public.kidut_push_secret() from public, anon, authenticated;
grant execute on function public.kidut_push_secret() to service_role;

-- Pemicu juga memangkas spasi/baris baru yang ikut tertempel.
create or replace function public.notify_partner_push()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  fn_url text;
  fn_secret text;
begin
  select btrim(decrypted_secret) into fn_url from vault.decrypted_secrets where name = 'kidut_push_url';
  select btrim(decrypted_secret) into fn_secret from vault.decrypted_secrets where name = 'kidut_push_secret';
  if fn_url is null or fn_secret is null then
    return new;
  end if;
  perform net.http_post(
    url := fn_url,
    body := jsonb_build_object('id', new.id),
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-kidut-secret', fn_secret)
  );
  return new;
end;
$$;
