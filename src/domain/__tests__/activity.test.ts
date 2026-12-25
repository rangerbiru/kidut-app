import { parseIds, partnerActivity, partnerMessage, remember, toNotify, unreadCount } from '../activity';

const row = (id: string, created_by: string, created_at: string, extra: Partial<{ status: string; deleted_at: string | null; kind: string }> = {}) => ({
  id, created_by, created_at, status: 'final', deleted_at: null, kind: 'keluar', ...extra,
});

const me = 'm-arrafi';
const rows = [
  row('a', 'm-wulan', '2026-12-25T08:00:00.000Z'),
  row('b', me, '2026-12-25T09:00:00.000Z'),
  row('c', 'm-wulan', '2026-12-25T10:00:00.000Z', { kind: 'pindah' }),
  row('d', 'm-wulan', '2026-12-25T11:00:00.000Z', { status: 'draf' }),
  row('e', 'm-wulan', '2026-12-25T12:00:00.000Z', { deleted_at: '2026-12-25T12:05:00.000Z' }),
];

describe('partnerActivity', () => {
  it('hanya catatan final milik pasangan yang tidak dihapus, terbaru di atas', () => {
    expect(partnerActivity(rows, me).map((r) => r.id)).toEqual(['c', 'a']);
  });
});

describe('unreadCount', () => {
  it('menghitung yang belum pernah dilihat (berdasarkan ID, aman untuk catatan offline yang tiba belakangan)', () => {
    expect(unreadCount(partnerActivity(rows, me), ['c'])).toBe(1);
  });
  it('belum pernah membuka lonceng: semua dihitung', () => {
    expect(unreadCount(partnerActivity(rows, me), null)).toBe(2);
  });
});

describe('toNotify (untuk notifikasi)', () => {
  it('belum ada catatan ID: tidak memberi notifikasi apa pun (hindari banjir saat pertama dipasang)', () => {
    expect(toNotify(partnerActivity(rows, me), null)).toEqual([]);
  });
  it('hanya yang belum pernah diberi notifikasi, urut lama ke baru', () => {
    expect(toNotify(partnerActivity(rows, me), []).map((r) => r.id)).toEqual(['a', 'c']);
    expect(toNotify(partnerActivity(rows, me), ['a']).map((r) => r.id)).toEqual(['c']);
  });
});

describe('remember', () => {
  it('menambah ID baru di depan dan membatasi panjangnya', () => {
    expect(remember(['x', 'y'], ['a', 'x'], 3)).toEqual(['a', 'x', 'y']);
  });
});

describe('partnerMessage (isi notifikasi)', () => {
  const base = { name: 'Wulan', amount: 45000, category: 'Makan & Minum', from: 'GoPay', to: null, note: 'makan siang' };
  it('keluar: nama, jenis, nominal; isi = kategori · dompet · catatan', () => {
    expect(partnerMessage({ ...base, kind: 'keluar' }, false)).toEqual({ title: 'Wulan mencatat keluar Rp 45.000', body: 'Makan & Minum · GoPay · makan siang' });
  });
  it('pindah: dompet asal → tujuan', () => {
    expect(partnerMessage({ ...base, kind: 'pindah', category: null, from: 'BSI', to: 'Tabungan', note: '' }, false)).toEqual({ title: 'Wulan memindahkan Rp 45.000', body: 'BSI → Tabungan' });
  });
  it('pindah dengan nominal disembunyikan tetap kalimat utuh', () => {
    expect(partnerMessage({ ...base, kind: 'pindah', from: 'BSI', to: 'Tabungan' }, true).title).toBe('Wulan memindahkan saldo');
  });
  it('nominal disembunyikan: tanpa angka di layar kunci', () => {
    expect(partnerMessage({ ...base, kind: 'masuk', category: 'Gaji', note: '' }, true)).toEqual({ title: 'Wulan mencatat masuk', body: 'Gaji · GoPay' });
  });
});

describe('parseIds', () => {
  it('membaca JSON daftar ID; rusak atau kosong → null', () => {
    expect(parseIds('["a","b"]')).toEqual(['a', 'b']);
    expect(parseIds('{x')).toBeNull();
    expect(parseIds(undefined)).toBeNull();
  });
});
