// app.config.ts berjalan di Node, tapi tsconfig sengaja tidak memuat tipe Node untuk seluruh kode RN.
// Cukup deklarasikan satu fungsi yang dipakai di sana.
declare module 'node:fs' {
  export function existsSync(path: string): boolean;
}
