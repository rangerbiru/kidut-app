/** Huruf kecil, spasi tunggal: kunci catatan, favorit, dan category_hints. */
export const normalize = (s: string | null | undefined): string => (s ?? '').toLowerCase().replace(/\s+/g, ' ').trim();

export const hasWord = (text: string, word: string): boolean => ` ${normalize(text).replace(/[^\p{L}\p{N}]+/gu, ' ')} `.includes(` ${normalize(word)} `);
