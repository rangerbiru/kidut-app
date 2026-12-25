import { layoutSummary } from '../widget';

// Tombol harus selalu muat: tinggi yang dipakai semua baris tidak boleh melebihi kotak (selama kotak ≥ batas minimum).
const used = (h: number, w = 320) => {
  const f = layoutSummary(h, w);
  return 12 * 2 + 34 + (f.showHeader ? 22 : 0) + (f.showMonth ? 22 : 0) + 4 + f.button;
};

describe('layoutSummary', () => {
  it('kotak rancangan (170 dp): semua baris dan tombol penuh 44 dp', () => {
    expect(layoutSummary(170, 320)).toEqual({ showHeader: true, showMonth: true, button: 44, compact: false });
  });

  it('kotak 4x2 di HP Xiaomi (sekitar 140 dp): baris bulan dibuang dulu', () => {
    const f = layoutSummary(140, 320);
    expect(f.showMonth).toBe(false);
    expect(f.showHeader).toBe(true);
  });

  it('kotak pendek (110 dp): judul ikut dibuang, tombol tetap ada', () => {
    const f = layoutSummary(110, 320);
    expect(f.showHeader).toBe(false);
    expect(f.button).toBeGreaterThanOrEqual(32);
  });

  it.each([100, 110, 120, 130, 140, 150, 160, 170, 200, 260])('tinggi %i dp: tidak ada yang keluar kotak', (h) => {
    expect(used(h)).toBeLessThanOrEqual(Math.max(h, 12 * 2 + 34 + 4 + 32));
  });

  it('kotak sempit: tombol tanpa ikon', () => {
    expect(layoutSummary(170, 220).compact).toBe(true);
    expect(layoutSummary(170, 320).compact).toBe(false);
  });
});
