-- =====================================================================
-- Kidut — skema awal
-- Postgres (Supabase). Semua nominal dalam rupiah, bilangan bulat (bigint).
-- Semua ID dibuat di HP (UUID) supaya data bisa dibuat saat offline.
-- Hapus = soft delete (deleted_at), supaya sinkronisasi offline aman.
-- =====================================================================

-- gen_random_uuid() bawaan Postgres 13+, tidak perlu ekstensi

-- ---------------------------------------------------------------------
-- Helper: updated_at otomatis
-- ---------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- ---------------------------------------------------------------------
-- households: satu rumah tangga, dua anggota
-- ---------------------------------------------------------------------
create table public.households (
  id               uuid primary key default gen_random_uuid(),
  name             text not null default 'Rumah Kita',
  cycle_start_day  smallint not null default 25 check (cycle_start_day between 1 and 28),
  invite_code      text not null unique check (invite_code ~ '^[0-9]{6}$'),
  created_by       uuid not null references auth.users(id),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- members: akun Supabase yang tergabung di rumah tangga
-- ---------------------------------------------------------------------
create table public.members (
  id              uuid primary key default gen_random_uuid(),
  household_id    uuid not null references public.households(id) on delete cascade,
  user_id         uuid not null unique references auth.users(id) on delete cascade,
  display_name    text not null check (char_length(display_name) between 1 and 30),
  role            text not null check (role in ('suami','istri')),
  reminder_time   time not null default '21:00',
  reminder_on     boolean not null default true,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (household_id, role)
);

-- ---------------------------------------------------------------------
-- Hak akses: apakah akun yang login anggota rumah tangga ini?
-- security definer supaya tidak rekursif terhadap RLS members.
-- ---------------------------------------------------------------------
create or replace function public.is_household_member(hid uuid)
returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.members m
    where m.household_id = hid and m.user_id = auth.uid()
  );
$$;

create or replace function public.my_member_id(hid uuid)
returns uuid
language sql stable security definer set search_path = public as $$
  select m.id from public.members m
  where m.household_id = hid and m.user_id = auth.uid();
$$;

-- ---------------------------------------------------------------------
-- wallets: dompet. owner_member_id NULL = milik Bersama.
-- ---------------------------------------------------------------------
create table public.wallets (
  id                  uuid primary key default gen_random_uuid(),
  household_id        uuid not null references public.households(id) on delete cascade,
  name                text not null check (char_length(name) between 1 and 30),
  owner_member_id     uuid references public.members(id) on delete set null,
  kind                text not null check (kind in ('tunai','bank','ewallet','tabungan')),
  provider            text check (provider in ('bsi','jago','gopay','dana','shopeepay','lainnya')),
  opening_balance     bigint not null default 0,
  sort_order          integer not null default 0,
  last_reconciled_at  timestamptz,
  archived_at         timestamptz,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  deleted_at          timestamptz
);
create index wallets_household_idx on public.wallets (household_id);

-- ---------------------------------------------------------------------
-- categories
-- keywords: array JSON berisi kata kunci untuk input satu kalimat.
-- system = kategori yang tidak bisa diarsipkan (Tidak tercatat).
-- ---------------------------------------------------------------------
create table public.categories (
  id             uuid primary key default gen_random_uuid(),
  household_id   uuid not null references public.households(id) on delete cascade,
  name           text not null check (char_length(name) between 1 and 30),
  direction      text not null check (direction in ('keluar','masuk')),
  icon           text not null,            -- nama ikon Phosphor tanpa akhiran "Icon", mis. 'ForkKnife'
  keywords       jsonb not null default '[]'::jsonb,
  system_key     text check (system_key in ('tidak_tercatat','gaji','kelas_online')),
  sort_order     integer not null default 0,
  archived_at    timestamptz,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  deleted_at     timestamptz,
  unique (household_id, direction, system_key)
);
create index categories_household_idx on public.categories (household_id);

-- ---------------------------------------------------------------------
-- savings_goals: target tabungan, masing-masing punya dompet tabungan sendiri
-- ---------------------------------------------------------------------
create table public.savings_goals (
  id              uuid primary key default gen_random_uuid(),
  household_id    uuid not null references public.households(id) on delete cascade,
  wallet_id       uuid not null unique references public.wallets(id),
  name            text not null check (char_length(name) between 1 and 40),
  icon            text not null default 'PiggyBank',
  target_amount   bigint not null check (target_amount > 0),
  target_date     date not null,
  sort_order      integer not null default 0,
  achieved_at     timestamptz,
  archived_at     timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  deleted_at      timestamptz
);

-- ---------------------------------------------------------------------
-- debts: utang-piutang sederhana
-- ---------------------------------------------------------------------
create table public.debts (
  id              uuid primary key default gen_random_uuid(),
  household_id    uuid not null references public.households(id) on delete cascade,
  counterparty    text not null check (char_length(counterparty) between 1 and 40),
  direction       text not null check (direction in ('kita_berutang','dihutangi')),
  amount          bigint not null check (amount > 0),
  due_on          date,
  note            text,
  settled_at      timestamptz,
  created_by      uuid not null references public.members(id),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  deleted_at      timestamptz
);

-- ---------------------------------------------------------------------
-- recurring_rules: transaksi rutin (gaji, tagihan, cicilan)
-- ---------------------------------------------------------------------
create table public.recurring_rules (
  id               uuid primary key default gen_random_uuid(),
  household_id     uuid not null references public.households(id) on delete cascade,
  kind             text not null check (kind in ('keluar','masuk','pindah')),
  amount           bigint not null check (amount > 0),
  wallet_id        uuid not null references public.wallets(id),
  to_wallet_id     uuid references public.wallets(id),
  category_id      uuid references public.categories(id),
  note             text not null default '',
  day_of_month     smallint not null check (day_of_month between 1 and 31),
  auto_confirm     boolean not null default false,
  count_before_due boolean not null default true,   -- ikut dihitung di "Bisa dipakai" sebelum terjadi
  starts_on        date not null default current_date,
  active           boolean not null default true,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  deleted_at       timestamptz,
  check ((kind = 'pindah') = (to_wallet_id is not null))
);

-- ---------------------------------------------------------------------
-- shopping_templates & shopping_items: daftar belanja bulanan
-- ---------------------------------------------------------------------
create table public.shopping_templates (
  id                 uuid primary key default gen_random_uuid(),
  household_id       uuid not null references public.households(id) on delete cascade,
  name               text not null check (char_length(name) between 1 and 40),
  estimate           bigint not null default 0 check (estimate >= 0),
  quantity_note      text not null default '',     -- mis. "2 kg", "1 dus"
  category_id        uuid references public.categories(id),
  default_wallet_id  uuid references public.wallets(id),
  sort_order         integer not null default 0,
  archived_at        timestamptz,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  deleted_at         timestamptz
);

-- transactions dibuat dulu karena shopping_items merujuknya
create table public.transactions (
  id                 uuid primary key default gen_random_uuid(),
  household_id       uuid not null references public.households(id) on delete cascade,
  kind               text not null check (kind in ('keluar','masuk','pindah')),
  status             text not null default 'final' check (status in ('draf','final')),
  amount             bigint not null check (amount > 0 and amount <= 1000000000),
  wallet_id          uuid not null references public.wallets(id),
  to_wallet_id       uuid references public.wallets(id),
  category_id        uuid references public.categories(id),
  occurred_on        date not null,                  -- tanggal lokal Asia/Jakarta
  occurred_at        timestamptz not null default now(),
  note               text not null default '',
  source             text not null default 'manual'
                     check (source in ('manual','favorit','kalimat','rutin','notifikasi','belanja','cocokkan','widget')),
  created_by         uuid not null references public.members(id),
  recurring_rule_id  uuid references public.recurring_rules(id),
  goal_id            uuid references public.savings_goals(id),
  debt_id            uuid references public.debts(id),
  notification_key   text,                            -- hash notifikasi asal, untuk anti-ganda
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  deleted_at         timestamptz,
  check ((kind = 'pindah') = (to_wallet_id is not null)),
  check (kind <> 'pindah' or category_id is null),
  check (to_wallet_id is null or to_wallet_id <> wallet_id)
);
create index transactions_household_date_idx on public.transactions (household_id, occurred_on desc);
create index transactions_wallet_idx on public.transactions (wallet_id);
create index transactions_to_wallet_idx on public.transactions (to_wallet_id);
create index transactions_category_idx on public.transactions (category_id);
create unique index transactions_notification_key_uq
  on public.transactions (household_id, notification_key) where notification_key is not null;

create table public.shopping_items (
  id              uuid primary key default gen_random_uuid(),
  household_id    uuid not null references public.households(id) on delete cascade,
  cycle_start     date not null,                     -- tanggal mulai siklus, mis. 2026-12-25
  template_id     uuid references public.shopping_templates(id),
  name            text not null check (char_length(name) between 1 and 40),
  quantity_note   text not null default '',
  estimate        bigint not null default 0 check (estimate >= 0),
  actual          bigint check (actual >= 0),
  category_id     uuid references public.categories(id),
  checked_by      uuid references public.members(id),
  checked_at      timestamptz,
  transaction_id  uuid references public.transactions(id),
  sort_order      integer not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  deleted_at      timestamptz
);
create index shopping_items_cycle_idx on public.shopping_items (household_id, cycle_start);

-- ---------------------------------------------------------------------
-- budgets: anggaran per kategori per siklus (nominal tetap)
-- ---------------------------------------------------------------------
create table public.budgets (
  id             uuid primary key default gen_random_uuid(),
  household_id   uuid not null references public.households(id) on delete cascade,
  category_id    uuid not null references public.categories(id),
  amount         bigint not null check (amount > 0),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  deleted_at     timestamptz
);
create unique index budgets_category_uq on public.budgets (household_id, category_id) where deleted_at is null;

-- ---------------------------------------------------------------------
-- category_hints: kategori yang dipelajari dari nama penerima / kata kunci
-- ---------------------------------------------------------------------
create table public.category_hints (
  id             uuid primary key default gen_random_uuid(),
  household_id   uuid not null references public.households(id) on delete cascade,
  pattern        text not null,                      -- huruf kecil, tanpa spasi ganda
  category_id    uuid not null references public.categories(id),
  hits           integer not null default 1,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  unique (household_id, pattern)
);

-- ---------------------------------------------------------------------
-- favorites: favorit yang disematkan atau disembunyikan per anggota
-- (favorit otomatis dihitung di HP; tabel ini hanya menyimpan pilihan manual)
-- ---------------------------------------------------------------------
create table public.favorites (
  id             uuid primary key default gen_random_uuid(),
  household_id   uuid not null references public.households(id) on delete cascade,
  member_id      uuid not null references public.members(id) on delete cascade,
  signature      text not null,                      -- kind|category_id|wallet_id|amount|note_normal
  state          text not null check (state in ('pinned','hidden')),
  label          text not null default '',
  kind           text not null check (kind in ('keluar','masuk')),
  amount         bigint not null check (amount > 0),
  category_id    uuid references public.categories(id),
  wallet_id      uuid references public.wallets(id),
  note           text not null default '',
  sort_order     integer not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  deleted_at     timestamptz,
  unique (member_id, signature)
);

-- ---------------------------------------------------------------------
-- day_marks: tanda "hari ini nihil" per anggota (untuk pengingat & statistik)
-- id dibuat deterministik di HP: uuidv5(member_id + tanggal)
-- ---------------------------------------------------------------------
create table public.day_marks (
  id             uuid primary key,
  household_id   uuid not null references public.households(id) on delete cascade,
  member_id      uuid not null references public.members(id) on delete cascade,
  day            date not null,
  mark           text not null default 'nihil' check (mark in ('nihil')),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  unique (member_id, day)
);

-- ---------------------------------------------------------------------
-- Trigger updated_at
-- ---------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array[
    'households','members','wallets','categories','savings_goals','debts',
    'recurring_rules','shopping_templates','transactions','shopping_items',
    'budgets','category_hints','favorites','day_marks'
  ] loop
    execute format(
      'create trigger %I_updated_at before update on public.%I
         for each row execute function public.set_updated_at()', t, t);
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------
alter table public.households enable row level security;
alter table public.members enable row level security;

create policy households_select on public.households
  for select to authenticated using (public.is_household_member(id));
create policy households_update on public.households
  for update to authenticated using (public.is_household_member(id))
  with check (public.is_household_member(id));
-- insert households hanya lewat RPC create_household (security definer)

create policy members_select on public.members
  for select to authenticated using (public.is_household_member(household_id));
create policy members_update_self on public.members
  for update to authenticated using (user_id = auth.uid())
  with check (user_id = auth.uid());
-- insert members hanya lewat RPC create_household / join_household

do $$
declare t text;
begin
  foreach t in array array[
    'wallets','categories','savings_goals','debts','recurring_rules',
    'shopping_templates','transactions','shopping_items','budgets',
    'category_hints','favorites','day_marks'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format(
      'create policy %I_all on public.%I for all to authenticated
         using (public.is_household_member(household_id))
         with check (public.is_household_member(household_id))', t, t);
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- Kategori bawaan
-- ---------------------------------------------------------------------
create or replace function public.seed_default_categories(hid uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  insert into public.categories (household_id, name, direction, icon, keywords, system_key, sort_order) values
    (hid, 'Makan & Minum',    'keluar', 'ForkKnife',       '["makan","minum","nasi","kopi","jajan","sarapan","bakso","mie","warteg","gofood","grabfood","shopeefood"]', null, 1),
    (hid, 'Belanja Dapur',    'keluar', 'Basket',          '["sayur","pasar","beras","telur","minyak","bumbu","indomaret","alfamart","superindo"]', null, 2),
    (hid, 'Transportasi',     'keluar', 'Motorcycle',      '["ojek","gojek","grab","parkir","tol","angkot","krl","busway","maxim"]', null, 3),
    (hid, 'Bensin',           'keluar', 'GasPump',         '["bensin","pertalite","pertamax","spbu","bbm"]', null, 4),
    (hid, 'Tagihan',          'keluar', 'Receipt',         '["listrik","pln","token","pdam","air","bpjs","cicilan","kontrakan","sewa"]', null, 5),
    (hid, 'Pulsa & Internet', 'keluar', 'WifiHigh',        '["pulsa","kuota","paket","wifi","indihome","internet"]', null, 6),
    (hid, 'Rumah',            'keluar', 'House',           '["sabun","deterjen","galon","gas","elpiji","perabot"]', null, 7),
    (hid, 'Kesehatan',        'keluar', 'FirstAidKit',     '["obat","apotek","dokter","klinik","vitamin"]', null, 8),
    (hid, 'Pendidikan',       'keluar', 'GraduationCap',   '["buku","kursus","sekolah","spp","les"]', null, 9),
    (hid, 'Hiburan',          'keluar', 'Popcorn',         '["nonton","bioskop","netflix","spotify","youtube","game","jalan"]', null, 10),
    (hid, 'Pakaian',          'keluar', 'TShirt',          '["baju","celana","sepatu","jilbab","kaos"]', null, 11),
    (hid, 'Sedekah',          'keluar', 'HandHeart',       '["sedekah","infaq","zakat","donasi","kotak amal"]', null, 12),
    (hid, 'Hadiah',           'keluar', 'Gift',            '["kado","hadiah","angpao","kondangan"]', null, 13),
    (hid, 'Lainnya',          'keluar', 'DotsThreeCircle', '[]', null, 98),
    (hid, 'Tidak tercatat',   'keluar', 'Question',        '[]', 'tidak_tercatat', 99),
    (hid, 'Gaji',             'masuk',  'Briefcase',       '["gaji","payroll","thr"]', 'gaji', 1),
    (hid, 'Kelas online',     'masuk',  'ChalkboardTeacher','["kelas","les","murid","peserta","kursus"]', 'kelas_online', 2),
    (hid, 'Bonus',            'masuk',  'Confetti',        '["bonus","insentif"]', null, 3),
    (hid, 'Hadiah',           'masuk',  'Gift',            '["hadiah","angpao"]', null, 4),
    (hid, 'Lainnya',          'masuk',  'DotsThreeCircle', '[]', null, 98),
    (hid, 'Tidak tercatat',   'masuk',  'Question',        '[]', 'tidak_tercatat', 99);
end $$;

-- ---------------------------------------------------------------------
-- RPC: buat rumah tangga (anggota pertama)
-- ---------------------------------------------------------------------
create or replace function public.create_household(
  p_display_name text,
  p_role text,
  p_household_name text default 'Rumah Kita'
) returns json
language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_hid uuid;
  v_mid uuid;
  v_code text;
begin
  if v_uid is null then raise exception 'not_authenticated'; end if;
  if exists (select 1 from public.members where user_id = v_uid) then
    raise exception 'already_member';
  end if;
  if p_role not in ('suami','istri') then raise exception 'invalid_role'; end if;

  loop
    v_code := lpad((floor(random() * 1000000))::int::text, 6, '0');
    exit when not exists (select 1 from public.households where invite_code = v_code);
  end loop;

  insert into public.households (name, invite_code, created_by)
  values (coalesce(nullif(trim(p_household_name), ''), 'Rumah Kita'), v_code, v_uid)
  returning id into v_hid;

  insert into public.members (household_id, user_id, display_name, role)
  values (v_hid, v_uid, trim(p_display_name), p_role)
  returning id into v_mid;

  perform public.seed_default_categories(v_hid);

  insert into public.wallets (household_id, name, owner_member_id, kind, sort_order) values
    (v_hid, 'Tunai ' || initcap(p_role), v_mid, 'tunai', 1),
    (v_hid, 'Rekening Bersama', null, 'bank', 50);

  return json_build_object('household_id', v_hid, 'member_id', v_mid, 'invite_code', v_code);
end $$;

-- ---------------------------------------------------------------------
-- RPC: gabung rumah tangga dengan kode undangan (anggota kedua)
-- ---------------------------------------------------------------------
create or replace function public.join_household(
  p_code text,
  p_display_name text,
  p_role text
) returns json
language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_hid uuid;
  v_mid uuid;
begin
  if v_uid is null then raise exception 'not_authenticated'; end if;
  if exists (select 1 from public.members where user_id = v_uid) then
    raise exception 'already_member';
  end if;
  if p_role not in ('suami','istri') then raise exception 'invalid_role'; end if;

  select id into v_hid from public.households where invite_code = p_code;
  if v_hid is null then raise exception 'code_not_found'; end if;

  if (select count(*) from public.members where household_id = v_hid) >= 2 then
    raise exception 'household_full';
  end if;
  if exists (select 1 from public.members where household_id = v_hid and role = p_role) then
    raise exception 'role_taken';
  end if;

  insert into public.members (household_id, user_id, display_name, role)
  values (v_hid, v_uid, trim(p_display_name), p_role)
  returning id into v_mid;

  insert into public.wallets (household_id, name, owner_member_id, kind, sort_order)
  values (v_hid, 'Tunai ' || initcap(p_role), v_mid, 'tunai', 2);

  return json_build_object('household_id', v_hid, 'member_id', v_mid);
end $$;

revoke all on function public.create_household(text, text, text) from public, anon;
revoke all on function public.join_household(text, text, text) from public, anon;
revoke all on function public.seed_default_categories(uuid) from public, anon, authenticated;
grant execute on function public.create_household(text, text, text) to authenticated;
grant execute on function public.join_household(text, text, text) to authenticated;

-- ---------------------------------------------------------------------
-- Publikasi untuk PowerSync (replikasi logis)
-- ---------------------------------------------------------------------
create publication powersync for table
  public.households, public.members, public.wallets, public.categories,
  public.savings_goals, public.debts, public.recurring_rules,
  public.shopping_templates, public.transactions, public.shopping_items,
  public.budgets, public.category_hints, public.favorites, public.day_marks;
