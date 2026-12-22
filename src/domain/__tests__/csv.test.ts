import { toCsv } from '../csv';

it('mengutip koma, kutip, dan baris baru; diawali BOM', () => {
  expect(toCsv(['a', 'b'], [['x,y', 'bilang "hai"'], [5, null]])).toBe('﻿a,b\r\n"x,y","bilang ""hai"""\r\n5,\r\n');
});
it('menetralkan teks yang akan dibaca sebagai rumus spreadsheet', () => {
  expect(toCsv(['a'], [['=1+1'], [-5]])).toBe("﻿a\r\n'=1+1\r\n-5\r\n");
});
