/**
 * Invoice dates, numbers and months. Invoices are Indian records, so every
 * date is the day in India (IST, UTC+5:30, no daylight saving), whatever the
 * server's or the viewer's time zone. Pure and client-safe.
 */

export const INVOICE_TIME_ZONE = "Asia/Kolkata";
const IST_OFFSET_MS = (5 * 60 + 30) * 60 * 1000;

/** The calendar day in India: { year, month 1-12, day }. */
export function istDay(at: Date | number): { year: number; month: number; day: number } {
  const shifted = new Date((typeof at === "number" ? at : at.getTime()) + IST_OFFSET_MS);
  return { year: shifted.getUTCFullYear(), month: shifted.getUTCMonth() + 1, day: shifted.getUTCDate() };
}

/** "2026-27": the Indian financial year, April to March, of a moment. */
export function fiscalYear(at: Date | number): string {
  const { year, month } = istDay(at);
  const start = month >= 4 ? year : year - 1;
  return `${start}-${String((start + 1) % 100).padStart(2, "0")}`;
}

/** "GM/26-27/0001". At most 16 characters with a prefix of up to five. */
export function invoiceNumber(prefix: string, fy: string, seq: number): string {
  return `${prefix}/${fy.slice(2)}/${String(seq).padStart(4, "0")}`;
}

/** "2026-11": the month in India a moment falls in. */
export function monthKey(at: Date | number): string {
  const { year, month } = istDay(at);
  return `${year}-${String(month).padStart(2, "0")}`;
}

export const MONTH_KEY = /^(\d{4})-(0[1-9]|1[0-2])$/;

/** The month's bounds as moments: [start, end), each at midnight in India. Null for a malformed key. */
export function monthRange(key: string): { start: Date; end: Date } | null {
  const match = MONTH_KEY.exec(key);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  return {
    start: new Date(Date.UTC(year, month - 1, 1) - IST_OFFSET_MS),
    end: new Date(Date.UTC(year, month, 1) - IST_OFFSET_MS),
  };
}

/** The month before the one `at` falls in, in India. */
export function previousMonthKey(at: Date | number): string {
  const { year, month } = istDay(at);
  return month === 1 ? `${year - 1}-12` : `${year}-${String(month - 1).padStart(2, "0")}`;
}

/** "November 2026". */
export function monthLabel(key: string): string {
  const range = monthRange(key);
  if (!range) return key;
  return new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: INVOICE_TIME_ZONE }).format(range.start);
}

/** "18 Nov 2026", the day in India. */
export function invoiceDate(at: Date | number | string): string {
  const date = typeof at === "string" ? new Date(at) : new Date(at);
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: INVOICE_TIME_ZONE }).format(date);
}

