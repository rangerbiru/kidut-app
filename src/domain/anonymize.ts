/** Menyamarkan contoh notifikasi sebelum diekspor: struktur kalimat dipertahankan (08 §B.4). */
const NAME_AFTER = /\b(ke|dari|kepada|di|oleh)\s+(?!rek\b|rekening\b|NAMA\b)((?:\p{Lu}[\p{L}.'&-]*)(?:\s+(?!Rp\b|IDR\b)\p{Lu}[\p{L}.'&-]*)*)/gu;
const GREETING = /\b(Halo|Hai|Hi|Yth\.?|Bpk\.?|Ibu|Bapak|Sdr\.?i?)\s+(?!NAMA\b)\p{Lu}[\p{L}.'-]*(?:\s+\p{Lu}[\p{L}.'-]*)*/gu;
const KEEP = new Set(['BSI', 'DANA', 'GoPay', 'ShopeePay', 'Jago', 'Bank']);

export function anonymize(text: string): string {
  return text
    .replace(GREETING, '$1 NAMA')
    .replace(NAME_AFTER, (all, prep: string, name: string) => (KEEP.has(name.split(' ')[0].replace(/\.$/, '')) ? all : `${prep} NAMA${/\.$/.test(name) ? '.' : ''}`))
    .replace(/\d/g, '1');
}
