import { ThaiMcpError } from "../../core/errors.js";

export const BE_OFFSET = 543;

const MONTHS = [
  "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
  "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม",
];
const MONTHS_SHORT = [
  "ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.",
  "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค.",
];
const WEEKDAYS = ["อาทิตย์", "จันทร์", "อังคาร", "พุธ", "พฤหัสบดี", "ศุกร์", "เสาร์"];

export interface ThaiDate {
  iso_ce: string;
  year_ce: number;
  year_be: number;
  weekday_th: string;
  long_th: string;
  short_th: string;
}

/**
 * Parse YYYY-MM-DD in either era and return both. `era` says which era the input year is in.
 * Dates are handled as calendar dates in UTC, so no time zone can shift the day.
 */
export function convertThaiDate(input: string, era: "ce" | "be"): ThaiDate {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(input.trim());
  if (!m) {
    throw new ThaiMcpError("INVALID_DATE", "รูปแบบวันที่ต้องเป็น YYYY-MM-DD", "Date must be YYYY-MM-DD");
  }
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const yearCe = era === "be" ? y - BE_OFFSET : y;
  if (yearCe < 1 || yearCe > 9999 - BE_OFFSET) {
    throw new ThaiMcpError("INVALID_DATE", "ปีอยู่นอกช่วงที่รองรับ", "Year out of supported range");
  }
  const t = Date.UTC(yearCe, mo - 1, d);
  const dt = new Date(t);
  dt.setUTCFullYear(yearCe); // Date.UTC maps years 0-99 to 1900s
  if (dt.getUTCFullYear() !== yearCe || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) {
    throw new ThaiMcpError("INVALID_DATE", "ไม่มีวันที่นี้ในปฏิทิน", "Date does not exist");
  }
  const yearBe = yearCe + BE_OFFSET;
  const pad = (n: number, w: number) => String(n).padStart(w, "0");
  return {
    iso_ce: `${pad(yearCe, 4)}-${pad(mo, 2)}-${pad(d, 2)}`,
    year_ce: yearCe,
    year_be: yearBe,
    weekday_th: WEEKDAYS[dt.getUTCDay()]!,
    long_th: `${d} ${MONTHS[mo - 1]} ${yearBe}`,
    short_th: `${d} ${MONTHS_SHORT[mo - 1]} ${String(yearBe).slice(-2)}`,
  };
}
