import { ThaiMcpError } from "../../core/errors.js";
import { BE_OFFSET, convertThaiDate } from "../thai-id-utils/thaiDate.js";
import type { HolidayProvider } from "./provider.js";
import type { Calendar, Holiday, Source } from "./types.js";

export const SPECIAL_HOLIDAY_NOTE =
  "วันหยุดพิเศษที่ประกาศหลังวันที่ data_as_of ไม่รวมอยู่ในข้อมูลนี้ / " +
  "Special holidays announced after data_as_of are not included.";

const WEEKDAYS = ["อาทิตย์", "จันทร์", "อังคาร", "พุธ", "พฤหัสบดี", "ศุกร์", "เสาร์"];
const DAY_MS = 86_400_000;
const MIN_YEAR = 1900;
const MAX_YEAR = 2200;
const MAX_N = 60;

type HolidayRef = { name_th: string; name_en: string; kind: Holiday["kind"]; unverified: boolean };

function invalidArgs(th: string, en: string): ThaiMcpError {
  return new ThaiMcpError("INVALID_ARGS", th, en);
}

/** Validate a CE date (YYYY-MM-DD) and return its UTC midnight timestamp. */
function parseCe(date: string): { iso: string; t: number } {
  const d = convertThaiDate(date, "ce");
  return { iso: d.iso_ce, t: Date.parse(`${d.iso_ce}T00:00:00Z`) };
}

function isoOf(t: number): string {
  return new Date(t).toISOString().slice(0, 10);
}

function yearOf(iso: string): number {
  return Number(iso.slice(0, 4));
}

function isWeekend(t: number): boolean {
  const wd = new Date(t).getUTCDay();
  return wd === 0 || wd === 6;
}

function holidaysOn(p: HolidayProvider, iso: string, cal: Calendar): Holiday[] {
  return p.holidaysFor(yearOf(iso), cal).filter((h) => h.date === iso);
}

function toRef(h: Holiday): HolidayRef {
  return { name_th: h.name_th, name_en: h.name_en, kind: h.kind, unverified: h.unverified === true };
}

export function isHoliday(
  p: HolidayProvider,
  date: string,
  cal: Calendar,
): {
  date: string;
  calendar: Calendar;
  weekday_th: string;
  is_weekend: boolean;
  is_holiday: boolean;
  is_business_day: boolean;
  holidays: HolidayRef[];
  data_as_of: string;
  note: string;
} {
  const { iso, t } = parseCe(date);
  const hs = holidaysOn(p, iso, cal); // throws YEAR_NOT_COVERED first
  const weekend = isWeekend(t);
  return {
    date: iso,
    calendar: cal,
    weekday_th: WEEKDAYS[new Date(t).getUTCDay()]!,
    is_weekend: weekend,
    is_holiday: hs.length > 0,
    is_business_day: !weekend && hs.length === 0,
    holidays: hs.map(toRef),
    data_as_of: p.yearMeta(yearOf(iso), cal).data_as_of,
    note: SPECIAL_HOLIDAY_NOTE,
  };
}

export function listHolidays(
  p: HolidayProvider,
  year: number,
  era: "ce" | "be",
  cal: Calendar,
): {
  year_ce: number;
  year_be: number;
  calendar: Calendar;
  holidays: Holiday[];
  unverified_count: number;
  sources: Source[];
  data_as_of: string;
  note: string;
} {
  if (!Number.isInteger(year)) throw invalidArgs("ปีต้องเป็นจำนวนเต็ม", "Year must be an integer");
  const yearCe = era === "be" ? year - BE_OFFSET : year;
  if (yearCe < MIN_YEAR || yearCe > MAX_YEAR) {
    throw invalidArgs("ปีต้องอยู่ในช่วง ค.ศ. 1900–2200", "Year must be within CE 1900–2200");
  }
  const holidays = p.holidaysFor(yearCe, cal).map((h) => ({ ...h, calendars: [...h.calendars] }));
  const meta = p.yearMeta(yearCe, cal);
  const keys = [...new Set(holidays.map((h) => h.source))];
  const sources = keys.flatMap((k) => {
    const s = meta.sources[k];
    return s ? [{ title: s.title, url: s.url, issued: s.issued }] : [];
  });
  return {
    year_ce: yearCe,
    year_be: yearCe + BE_OFFSET,
    calendar: cal,
    holidays,
    unverified_count: holidays.filter((h) => h.unverified === true).length,
    sources,
    data_as_of: meta.data_as_of,
    note: SPECIAL_HOLIDAY_NOTE,
  };
}

/**
 * The n-th business day strictly after `date`. Weekends and every listed holiday (including
 * unverified ones, to stay conservative) are skipped. Reaching an uncovered year throws.
 */
export function nextBusinessDay(
  p: HolidayProvider,
  date: string,
  n: number,
  cal: Calendar,
): {
  from: string;
  n: number;
  calendar: Calendar;
  date: string;
  skipped: { date: string; reason: "weekend" | "holiday" }[];
  relied_on_unverified: boolean;
  data_as_of: string;
  note: string;
} {
  if (!Number.isInteger(n) || n < 1 || n > MAX_N) {
    throw invalidArgs("n ต้องเป็นจำนวนเต็ม 1–60", "n must be an integer from 1 to 60");
  }
  const start = parseCe(date);
  const skipped: { date: string; reason: "weekend" | "holiday" }[] = [];
  const asOf = new Set<string>();
  let relied = false;
  let count = 0;
  let t = start.t;
  let iso = start.iso;
  while (count < n) {
    t += DAY_MS;
    iso = isoOf(t);
    const hs = holidaysOn(p, iso, cal); // throws YEAR_NOT_COVERED for an uncovered year
    asOf.add(p.yearMeta(yearOf(iso), cal).data_as_of);
    if (isWeekend(t)) {
      skipped.push({ date: iso, reason: "weekend" });
    } else if (hs.length > 0) {
      skipped.push({ date: iso, reason: "holiday" });
      if (hs.some((h) => h.unverified === true)) relied = true;
    } else {
      count++;
    }
  }
  return {
    from: start.iso,
    n,
    calendar: cal,
    date: iso,
    skipped,
    relied_on_unverified: relied,
    data_as_of: [...asOf].sort()[0]!,
    note: SPECIAL_HOLIDAY_NOTE,
  };
}
