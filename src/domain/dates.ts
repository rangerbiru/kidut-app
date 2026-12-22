/** Tanggal = string YYYY-MM-DD waktu Jakarta (UTC+7, tanpa DST). Tidak pernah new Date('YYYY-MM-DD'). */
export type LocalDate = string;

const OFFSET_MS = 7 * 3600_000;
const DAY_MS = 86_400_000;
export const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const WEEKDAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

export function partsOf(d: LocalDate): { y: number; m: number; d: number } {
  const [y, m, day] = d.split('-').map(Number);
  return { y, m, d: day };
}

const utc = (d: LocalDate) => { const p = partsOf(d); return Date.UTC(p.y, p.m - 1, p.d); };
const fromUtc = (ms: number): LocalDate => new Date(ms).toISOString().slice(0, 10);

export const todayJakarta = (now: Date = new Date()): LocalDate => fromUtc(now.getTime() + OFFSET_MS);
export const jakartaHour = (iso: string): number => new Date(Date.parse(iso) + OFFSET_MS).getUTCHours();

export function jakartaTime(iso: string): string {
  return new Date(Date.parse(iso) + OFFSET_MS).toISOString().slice(11, 16).replace(':', '.');
}

/** Momen saat jam dinding Jakarta menunjukkan `time` ("HH:MM") pada tanggal itu. */
export function jakartaDateTime(date: LocalDate, time: string): Date {
  const [h, m] = time.split(':').map(Number);
  return new Date(utc(date) + h * 3600_000 + m * 60_000 - OFFSET_MS);
}

export const addDays = (d: LocalDate, n: number): LocalDate => fromUtc(utc(d) + n * DAY_MS);
export const diffDays = (from: LocalDate, to: LocalDate): number => Math.round((utc(to) - utc(from)) / DAY_MS);
export const weekday = (d: LocalDate): number => new Date(utc(d)).getUTCDay();

/** month 1–12; boleh di luar rentang (dinormalkan). */
export const lastDayOfMonth = (year: number, month: number): number => new Date(Date.UTC(year, month, 0)).getUTCDate();

/** Tanggal ke-`day` di bulan itu, dijepit ke hari terakhir (31 → 28/30). */
export function dateInMonth(year: number, month: number, day: number): LocalDate {
  const first = new Date(Date.UTC(year, month - 1, 1));
  const y = first.getUTCFullYear();
  const m = first.getUTCMonth() + 1;
  return fromUtc(Date.UTC(y, m - 1, Math.min(day, lastDayOfMonth(y, m))));
}

export function addMonths(d: LocalDate, n: number): LocalDate {
  const p = partsOf(d);
  return dateInMonth(p.y, p.m + n, p.d);
}

export const shortDate = (d: LocalDate) => `${partsOf(d).d} ${MONTHS[partsOf(d).m - 1].slice(0, 3)}`;
export const fullDate = (d: LocalDate) => `${partsOf(d).d} ${MONTHS[partsOf(d).m - 1]} ${partsOf(d).y}`;

export function dayLabel(d: LocalDate, today: LocalDate): string {
  if (d === today) return 'Hari ini';
  if (d === addDays(today, -1)) return 'Kemarin';
  return `${WEEKDAYS[weekday(d)]}, ${shortDate(d)}`;
}
