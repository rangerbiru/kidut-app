-- Tes RLS & RPC (pgTAP). Jalankan: npx supabase test db --linked supabase/tests
-- Semua dijalankan dalam satu transaksi lalu di-rollback.
begin;
create extension if not exists pgtap with schema extensions;
select plan(12);

insert into auth.users (id, email) values
  ('a0000000-0000-4000-8000-000000000001', 'a@test.local'),
  ('b0000000-0000-4000-8000-000000000002', 'b@test.local'),
  ('c0000000-0000-4000-8000-000000000003', 'c@test.local'),
  ('d0000000-0000-4000-8000-000000000004', 'd@test.local');

create or replace function pg_temp.masuk_sebagai(uid text) returns void language plpgsql as $$
begin
  perform set_config('role', 'authenticated', true);
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
end $$;

create temp table ctx (hid uuid, mid uuid, code text, wallet uuid);
grant all on ctx to authenticated;

select pg_temp.masuk_sebagai('a0000000-0000-4000-8000-000000000001');
insert into ctx (hid, mid, code)
select (r->>'household_id')::uuid, (r->>'member_id')::uuid, r->>'invite_code'
from (select public.create_household('Andi', 'suami') as r) x;
update ctx set wallet = (select id from public.wallets where name = 'Rekening Bersama');

select pg_temp.masuk_sebagai('d0000000-0000-4000-8000-000000000004');
select throws_ok($$ select public.join_household('abc', 'Dodi', 'istri') $$, 'code_not_found', 'kode salah ditolak');
select throws_ok(format($$ select public.join_household(%L, 'Dodi', 'suami') $$, (select code from ctx)), 'role_taken', 'peran dobel ditolak');

select pg_temp.masuk_sebagai('b0000000-0000-4000-8000-000000000002');
select lives_ok(format($$ select public.join_household(%L, 'Rani', 'istri') $$, (select code from ctx)), 'pasangan bisa bergabung');
select is((select count(*)::int from public.members), 2, 'B melihat kedua anggota');
select ok(exists (select 1 from public.wallets where name = 'Tunai Suami'), 'B melihat dompet A');

select pg_temp.masuk_sebagai('d0000000-0000-4000-8000-000000000004');
select throws_ok(format($$ select public.join_household(%L, 'Dodi', 'istri') $$, (select code from ctx)), 'household_full', 'anggota ketiga ditolak');

select pg_temp.masuk_sebagai('a0000000-0000-4000-8000-000000000001');
select ok(exists (select 1 from public.wallets where name = 'Tunai Istri'), 'A melihat dompet B');
select throws_ok(
  format($$ insert into public.transactions (household_id, kind, amount, wallet_id, occurred_on, created_by)
            values (%L, 'pindah', 1000, %L, current_date, %L) $$, (select hid from ctx), (select wallet from ctx), (select mid from ctx)),
  '23514', null, 'pindah tanpa to_wallet_id ditolak');

select pg_temp.masuk_sebagai('c0000000-0000-4000-8000-000000000003');
select is((select count(*)::int from public.households), 0, 'C tidak melihat rumah tangga');
select is((select count(*)::int from public.wallets), 0, 'C tidak melihat dompet');
select throws_ok(
  format($$ insert into public.wallets (household_id, name, kind) values (%L, 'Susupan', 'bank') $$, (select hid from ctx)),
  '42501', null, 'C tidak bisa menulis');
select is((select count(*)::int from public.categories), 0, 'C tidak melihat kategori');

select * from finish();
rollback;
