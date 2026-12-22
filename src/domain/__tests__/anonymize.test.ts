import { anonymize } from '../anonymize';
it('menyamarkan nominal dan nomor rekening, menjaga struktur', () => {
  expect(anonymize('Transfer Rp45.000 ke rek 7012345678 berhasil')).toBe('Transfer Rp11.111 ke rek 1111111111 berhasil');
});
it('menyamarkan nama orang setelah ke/dari/kepada', () => {
  expect(anonymize('Kamu menerima Rp150.000 dari Siti Aminah.')).toBe('Kamu menerima Rp111.111 dari NAMA.');
  expect(anonymize('Pembayaran ke WARUNG BU SRI sebesar Rp 12.000')).toBe('Pembayaran ke NAMA sebesar Rp 11.111');
});
it('menyamarkan sapaan', () => expect(anonymize('Halo Andi Pratama, saldo masuk')).toBe('Halo NAMA, saldo masuk'));
