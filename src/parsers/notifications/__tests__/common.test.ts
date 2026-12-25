import { parseAmount, parseCounterparty, parseDirection, parseNotification, shouldIgnore } from '../common';

// Kasus di sini diturunkan dari aturan umum 08-WIDGET-NOTIFICATIONS §B.5, bukan dari format
// notifikasi bank tertentu. Fixture per sumber ditambahkan saat contoh asli sudah diekspor.

describe('parseAmount', () => {
  it.each([
    ['Pembayaran Rp45.000 berhasil', 45000],
    ['Pembayaran Rp 45.000,00 berhasil', 45000],
    ['Transfer IDR 45,000.00 berhasil', 45000],
    ['Bayar Rp45rb', 45000],
    ['Bayar Rp 2,5rb', 2500],
    ['Gaji Rp1,5jt diterima', 1500000],
    ['Transfer Rp 1.250.000 berhasil', 1250000],
    ['Transfer Rp1.250.000,50 berhasil', 1250000],
  ])('%s → %i', (text, amount) => {
    expect(parseAmount(text)).toBe(amount);
  });

  it('tanpa nominal → null', () => {
    expect(parseAmount('Transaksi berhasil')).toBeNull();
  });

  it('mengabaikan sisa saldo', () => {
    expect(parseAmount('Pembayaran Rp45.000 berhasil. Sisa saldo Rp120.000')).toBe(45000);
    expect(parseAmount('Saldo Rp120.000. Pembayaran Rp45.000 berhasil')).toBe(45000);
  });

  it('mengabaikan biaya admin', () => {
    expect(parseAmount('Biaya admin Rp2.500. Transfer ke NAMA Rp100.000 berhasil')).toBe(100000);
  });

  it('hanya ada nominal saldo → null', () => {
    expect(parseAmount('Sisa saldo kamu Rp120.000')).toBeNull();
  });
});

describe('parseDirection', () => {
  it.each([
    ['Pembayaran Rp45.000 berhasil', 'keluar'],
    ['Kamu berhasil membayar Rp45.000', 'keluar'],
    ['Transfer ke NAMA Rp50.000 berhasil', 'keluar'],
    ['Kirim ke NAMA Rp50.000', 'keluar'],
    ['Pembelian pulsa Rp25.000', 'keluar'],
    ['Top up ke NAMA Rp50.000', 'keluar'],
    ['Kamu menerima Rp100.000 dari NAMA', 'masuk'],
    ['Dana Rp100.000 diterima', 'masuk'],
    ['Uang masuk Rp100.000', 'masuk'],
    ['Transfer dari NAMA Rp100.000', 'masuk'],
    ['Rekening kredit Rp100.000', 'masuk'],
    ['Rekening debit Rp100.000', 'keluar'],
    ['Kamu berhasil mengirim Rp50.000 ke NAMA', 'keluar'],
    ['Kirim uang Rp50.000 berhasil', 'keluar'],
    ['Kamu telah mengirimkan uang sebesar Rp50.000', 'keluar'],
    ['Transfer Rp50.000 ke BSI berhasil', 'keluar'],
    ['Kamu menerima kiriman Rp50.000 dari NAMA', 'masuk'],
  ])('%s → %s', (text, kind) => {
    expect(parseDirection(text)).toBe(kind);
  });

  it('frasa khusus menang atas kata umum: "transfer dari" tetap masuk walau ada kata "transfer"', () => {
    expect(parseDirection('Transfer dari NAMA sebesar Rp100.000 berhasil')).toBe('masuk');
  });

  it('tanpa kata kerja transaksi → null', () => {
    expect(parseDirection('Rp100.000')).toBeNull();
  });
});

describe('parseCounterparty', () => {
  it.each([
    ['Transfer ke Budi Santoso sebesar Rp50.000 berhasil', 'Budi Santoso'],
    ['Pembayaran di Warung Bu Sri Rp25.000', 'Warung Bu Sri'],
    ['Kamu menerima Rp100.000 dari NAMA.', 'NAMA'],
    ['Kirim ke Toko Maju, Rp50.000', 'Toko Maju'],
  ])('%s → %s', (text, who) => {
    expect(parseCounterparty(text)).toBe(who);
  });

  it('tanpa ke/dari/di → null', () => {
    expect(parseCounterparty('Pembayaran Rp45.000 berhasil')).toBeNull();
  });
});

describe('shouldIgnore', () => {
  it.each([
    'Kode OTP kamu 123456. Jangan berikan ke siapa pun',
    'Kode verifikasi: 123456',
    'Promo spesial! Diskon Rp50.000 untuk pembayaran pertama',
    'Dapatkan cashback Rp10.000',
    'Login baru terdeteksi di perangkat lain',
    'Pengingat: tagihan Rp350.000 jatuh tempo besok',
    'Segera bayar tagihan Rp350.000',
  ])('%s', (text) => {
    expect(shouldIgnore(text)).toBe(true);
  });

  it('cashback yang sudah diterima tidak diabaikan', () => {
    expect(shouldIgnore('Cashback Rp10.000 diterima')).toBe(false);
  });

  it('transaksi biasa tidak diabaikan', () => {
    expect(shouldIgnore('Pembayaran Rp45.000 berhasil')).toBe(false);
  });
});

describe('parseNotification', () => {
  it('pembayaran lengkap', () => {
    expect(parseNotification({ title: 'Pembayaran berhasil', text: 'Pembayaran di Warung Bu Sri Rp25.000 berhasil' }))
      .toEqual({ kind: 'keluar', amount: 25000, counterparty: 'Warung Bu Sri' });
  });

  it('uang masuk lengkap, judul ikut dibaca', () => {
    expect(parseNotification({ title: 'Uang masuk', text: 'Rp100.000 dari NAMA' }))
      .toEqual({ kind: 'masuk', amount: 100000, counterparty: 'NAMA' });
  });

  it.each([
    [{ title: 'OTP', text: 'Kode OTP kamu 123456 untuk transfer Rp50.000' }],
    [{ title: 'Info', text: 'Transaksi berhasil' }],
    [{ title: 'Saldo', text: 'Sisa saldo kamu Rp120.000' }],
    [{ title: 'Promo', text: 'Promo: bayar Rp1 dapat cashback' }],
  ])('tidak yakin → null: %j', (n) => {
    expect(parseNotification(n)).toBeNull();
  });
});
