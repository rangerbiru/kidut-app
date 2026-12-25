-- Push notification catatan pasangan (FCM).
-- 1. push_tokens: token FCM per HP. Tidak disinkron ke klien; hanya lewat RPC di bawah.
-- 2. register_push_token / unregister_push_token: dipanggil aplikasi.
-- 3. Pemicu di transactions: catatan final baru → panggil Edge Function notify-partner lewat pg_net.
--    Alamat fungsi dan rahasianya disimpan di Vault (lihat docs/SETUP-PUSH.md), bukan di berkas ini.

create table if not exists public.push_tokens (
  token         text primary key,
  member_id     uuid not null references public.members(id) on delete cascade,
  household_id  uuid not null references public.households(id) on delete cascade,
  hide_amounts  boolean not null default false,
  updated_at    timestamptz not null default now()
);
create index if not exists push_tokens_household on public.push_tokens (household_id);

-- RLS menyala tanpa policy: klien tidak bisa membaca atau menulis langsung.
alter table public.push_tokens enable row level security;

create or replace function public.register_push_token(p_token text, p_hide_amounts boolean default false)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  m public.members%rowtype;
begin
  select * into m from public.members where user_id = auth.uid();
  if m.id is null then
    raise exception 'not_member';
  end if;
  if p_token is null or char_length(p_token) not between 20 and 4096 then
    raise exception 'invalid_token';
  end if;
  insert into public.push_tokens (token, member_id, household_id, hide_amounts, updated_at)
  values (p_token, m.id, m.household_id, coalesce(p_hide_amounts, false), now())
  on conflict (token) do update
    set member_id = excluded.member_id,
        household_id = excluded.household_id,
        hide_amounts = excluded.hide_amounts,
        updated_at = now();
end;
$$;

create or replace function public.unregister_push_token(p_token text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from public.push_tokens
  where token = p_token
    and member_id in (select id from public.members where user_id = auth.uid());
end;
$$;

revoke all on function public.register_push_token(text, boolean) from public, anon;
revoke all on function public.unregister_push_token(text) from public, anon;
grant execute on function public.register_push_token(text, boolean) to authenticated;
grant execute on function public.unregister_push_token(text) to authenticated;

create extension if not exists pg_net;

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
  select decrypted_secret into fn_url from vault.decrypted_secrets where name = 'kidut_push_url';
  select decrypted_secret into fn_secret from vault.decrypted_secrets where name = 'kidut_push_secret';
  -- belum disiapkan: diam saja, transaksi tetap tersimpan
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

revoke all on function public.notify_partner_push() from public, anon, authenticated;

-- Catatan rutin dibuat oleh kedua HP dengan ID yang sama: bukan kabar dari pasangan, lewati.
drop trigger if exists push_partner_insert on public.transactions;
create trigger push_partner_insert
  after insert on public.transactions
  for each row
  when (new.status = 'final' and new.deleted_at is null and new.source <> 'rutin')
  execute function public.notify_partner_push();

-- Draf yang disetujui (draf → final) juga dikabarkan. Edit biasa tidak.
drop trigger if exists push_partner_final on public.transactions;
create trigger push_partner_final
  after update of status on public.transactions
  for each row
  when (new.status = 'final' and old.status <> 'final' and new.deleted_at is null and new.source <> 'rutin')
  execute function public.notify_partner_push();
