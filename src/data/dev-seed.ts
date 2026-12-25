/** Data contoh untuk build pengembangan tanpa server (dan uji 5.000 transaksi). Tidak dipakai di rilis. */
import { addDays, jakartaDateTime, todayJakarta } from '@/domain/dates';
import { db } from './powersync/db';
import { insert, insertIfMissing, newId, nowIso, write } from './repo/base';
import { updateMember } from './repo/members';
import { useSession } from './session';

export const DEV_USER = 'dev-user';
const HH = '00000000-0000-4000-8000-000000000001';
const SUAMI = '00000000-0000-4000-8000-000000000002';
const ISTRI = '00000000-0000-4000-8000-000000000003';

const categories: [string, 'keluar' | 'masuk', string, string | null, string][] = [
  ['Makan & Minum', 'keluar', 'ForkKnife', null, '["makan","minum","nasi","kopi","jajan"]'],
  ['Belanja Dapur', 'keluar', 'Basket', null, '["sayur","pasar","beras","telur"]'],
  ['Transportasi', 'keluar', 'Motorcycle', null, '["ojek","gojek","grab","parkir"]'],
  ['Bensin', 'keluar', 'GasPump', null, '["bensin","pertalite","bbm"]'],
  ['Tagihan', 'keluar', 'Receipt', null, '["listrik","pln","pdam","bpjs"]'],
  ['Pulsa & Internet', 'keluar', 'WifiHigh', null, '["pulsa","kuota","wifi"]'],
  ['Rumah', 'keluar', 'House', null, '["sabun","galon","gas"]'],
  ['Kesehatan', 'keluar', 'FirstAidKit', null, '["obat","apotek","dokter"]'],
  ['Sedekah', 'keluar', 'HandHeart', null, '["sedekah","infaq","zakat"]'],
  ['Lainnya', 'keluar', 'DotsThreeCircle', null, '[]'],
  ['Tidak tercatat', 'keluar', 'Question', 'tidak_tercatat', '[]'],
  ['Gaji', 'masuk', 'Briefcase', 'gaji', '["gaji"]'],
  ['Kelas online', 'masuk', 'ChalkboardTeacher', 'kelas_online', '["kelas","les"]'],
  ['Lainnya', 'masuk', 'DotsThreeCircle', null, '[]'],
  ['Tidak tercatat', 'masuk', 'Question', 'tidak_tercatat', '[]'],
];

/** Rumah contoh yang dibuat sebelum 2026-12-25 masih bernama Andi/Rani: ganti ke nama baru. Hanya ID contoh. */
export async function renameDevMembers() {
  for (const [id, from, to] of [[SUAMI, 'Andi', 'Arrafi'], [ISTRI, 'Rani', 'Wulan']] as const) {
    const row = await db.getOptional<{ display_name: string }>('SELECT display_name FROM members WHERE id = ?', [id]);
    if (row?.display_name === from) await updateMember(id, { display_name: to });
  }
}

export async function seedDevHousehold() {
  await db.init();
  await write(async (tx) => {
    const added = await insertIfMissing(tx, 'households', { id: HH, name: 'Rumah contoh', cycle_start_day: 25, invite_code: '482913', created_at: nowIso() });
    if (!added) return;
    await insert(tx, 'members', { id: SUAMI, household_id: HH, user_id: DEV_USER, display_name: 'Arrafi', role: 'suami', reminder_time: '21:00', reminder_on: 1 });
    await insert(tx, 'members', { id: ISTRI, household_id: HH, user_id: 'dev-partner', display_name: 'Wulan', role: 'istri', reminder_time: '21:00', reminder_on: 1 });
    const wallets: [string, string | null, string, number][] = [
      ['Tunai Suami', SUAMI, 'tunai', 350_000], ['GoPay', SUAMI, 'ewallet', 420_000], ['BSI', SUAMI, 'bank', 2_100_000],
      ['Tunai Istri', ISTRI, 'tunai', 200_000], ['DANA', ISTRI, 'ewallet', 660_000], ['Rekening Bersama', null, 'bank', 3_950_000],
    ];
    for (const [i, [name, owner, kind, opening]] of wallets.entries()) {
      await insert(tx, 'wallets', { id: newId(), household_id: HH, name, owner_member_id: owner, kind, opening_balance: opening, sort_order: i, created_at: nowIso() });
    }
    for (const [i, [name, direction, icon, system_key, keywords]] of categories.entries()) {
      await insert(tx, 'categories', { id: newId(), household_id: HH, name, direction, icon, system_key, keywords, sort_order: i, created_at: nowIso() });
    }
  });
  useSession.getState().setUserId(DEV_USER);
}

/** Transaksi acak untuk mengukur daftar dan filter (Prompt 7). */
export async function seedDevTransactions(count = 5000) {
  const household = await db.getOptional<{ id: string }>('SELECT id FROM households LIMIT 1');
  if (!household) return;
  const wallets = await db.getAll<{ id: string }>("SELECT id FROM wallets WHERE kind != 'tabungan'");
  const members = await db.getAll<{ id: string }>('SELECT id FROM members');
  const cats = await db.getAll<{ id: string; direction: string }>('SELECT id, direction FROM categories WHERE system_key IS NULL');
  const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)]!;
  const today = todayJakarta();
  const notes = ['', '', '', 'Makan siang', 'Ojek ke kantor', 'Sayur pasar', 'Token listrik', 'Kopi', 'Parkir'];
  await write(async (tx) => {
    for (let i = 0; i < count; i++) {
      const kind = Math.random() < 0.12 ? 'masuk' : 'keluar';
      const day = addDays(today, -Math.floor((i / count) * 365));
      await insert(tx, 'transactions', {
        id: newId(), household_id: household.id, kind, status: 'final',
        amount: (1 + Math.floor(Math.random() * (kind === 'masuk' ? 200 : 60))) * (kind === 'masuk' ? 10_000 : 2_500),
        wallet_id: pick(wallets).id, category_id: pick(cats.filter((c) => c.direction === kind)).id,
        occurred_on: day, occurred_at: jakartaDateTime(day, `${String(7 + (i % 14)).padStart(2, '0')}:${String(i % 60).padStart(2, '0')}`).toISOString(),
        note: pick(notes), source: 'manual', created_by: pick(members).id, created_at: nowIso(), updated_at: nowIso(),
      });
    }
  });
}
