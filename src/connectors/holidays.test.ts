import assert from "node:assert/strict";
import { test } from "node:test";
import { ThaiMcpError } from "../core/errors.js";
import { BotApiProvider } from "./thai-holidays/botApiProvider.js";
import { isHoliday, listHolidays, nextBusinessDay, SPECIAL_HOLIDAY_NOTE } from "./thai-holidays/businessDay.js";
import { Y2026 } from "./thai-holidays/data/y2026.js";
import { Y2027 } from "./thai-holidays/data/y2027.js";
import { StaticProvider, staticProvider } from "./thai-holidays/staticProvider.js";
import type { Calendar, YearData } from "./thai-holidays/types.js";

const CALS: Calendar[] = ["government", "bank"];
const real = staticProvider;

function code(c: string) {
  return (e: unknown) => e instanceof ThaiMcpError && e.code === c;
}

/** Fixture year (2027 dates; 2027-01-01 is a Friday). Bank not covered. */
const FIXTURE: YearData = {
  year: 2027,
  data_as_of: "2026-12-09",
  sources: { fx: { title: "fixture", url: "https://example.invalid/fixture", issued: "2026-01-01" } },
  covered: { government: true, bank: false },
  holidays: [
    { date: "2027-01-08", name_th: "วันหยุดทดสอบ", name_en: "Test holiday", calendars: ["government"], kind: "special", source: "fx" },
    { date: "2027-01-11", name_th: "ชดเชย", name_en: "Substitute", calendars: ["government"], kind: "substitute", source: "fx" },
    { date: "2027-02-03", name_th: "ไม่ยืนยัน", name_en: "Unverified", calendars: ["government"], kind: "special", source: "fx", unverified: true },
  ],
};
const fx = new StaticProvider([FIXTURE]);

test("holidays: 2027-01-01 is a holiday in every covered calendar", () => {
  assert.equal(real.covers(2027, "bank"), true, "bank 2027 must be covered");
  for (const cal of CALS) {
    if (!real.covers(2027, cal)) continue;
    const r = isHoliday(real, "2027-01-01", cal);
    assert.equal(r.is_holiday, true, cal);
    assert.equal(r.is_business_day, false, cal);
    assert.equal(r.calendar, cal);
    assert.equal(r.weekday_th, "ศุกร์");
    assert.ok(r.holidays.length >= 1);
  }
});

test("holidays: a Saturday is a weekend and not a business day", () => {
  const r = isHoliday(real, "2027-01-02", "bank");
  assert.equal(r.is_weekend, true);
  assert.equal(r.is_business_day, false);
  assert.equal(r.weekday_th, "เสาร์");
});

test("holidays: Fri holiday + weekend + Mon substitute → Thu+1 is Tue, 4 skipped", () => {
  const r = nextBusinessDay(fx, "2027-01-07", 1, "government");
  assert.equal(r.date, "2027-01-12");
  assert.deepEqual(r.skipped, [
    { date: "2027-01-08", reason: "holiday" },
    { date: "2027-01-09", reason: "weekend" },
    { date: "2027-01-10", reason: "weekend" },
    { date: "2027-01-11", reason: "holiday" },
  ]);
  assert.equal(r.relied_on_unverified, false);
  assert.equal(r.from, "2027-01-07");
  assert.equal(r.n, 1);
});

test("holidays: skipping an unverified holiday sets relied_on_unverified", () => {
  const r = nextBusinessDay(fx, "2027-02-02", 1, "government");
  assert.equal(r.date, "2027-02-04");
  assert.equal(r.relied_on_unverified, true);
  const h = isHoliday(fx, "2027-02-03", "government");
  assert.equal(h.is_holiday, true);
  assert.equal(h.holidays[0]?.unverified, true);
});

test("holidays: n counts business days", () => {
  const r = nextBusinessDay(fx, "2027-01-07", 3, "government");
  assert.equal(r.date, "2027-01-14");
});

test("holidays: uncovered years and calendars throw YEAR_NOT_COVERED", () => {
  assert.throws(() => nextBusinessDay(real, "2027-12-30", 5, "government"), code("YEAR_NOT_COVERED"));
  assert.throws(() => nextBusinessDay(real, "2027-12-30", 5, "bank"), code("YEAR_NOT_COVERED"));
  assert.throws(() => isHoliday(real, "2028-01-03", "government"), code("YEAR_NOT_COVERED"));
  assert.throws(() => isHoliday(fx, "2027-01-08", "bank"), code("YEAR_NOT_COVERED"));
  assert.throws(() => listHolidays(fx, 2027, "ce", "bank"), code("YEAR_NOT_COVERED"));
  assert.equal(isHoliday(fx, "2027-01-08", "government").is_holiday, true);
});

test("holidays: YEAR_NOT_COVERED lists covered years and never echoes input", () => {
  try {
    isHoliday(real, "2199-05-05", "bank");
    assert.fail("should throw");
  } catch (e) {
    assert.ok(e instanceof ThaiMcpError);
    assert.equal(e.code, "YEAR_NOT_COVERED");
    assert.ok(!e.message.includes("2199"));
    assert.ok(e.en.includes("2027"));
  }
});

test("holidays: listHolidays converts BE and counts unverified", () => {
  const r = listHolidays(real, 2570, "be", "bank");
  assert.equal(r.year_ce, 2027);
  assert.equal(r.year_be, 2570);
  assert.equal(r.calendar, "bank");
  assert.ok(r.holidays.length > 0);
  assert.ok(r.holidays.every((h) => h.calendars.includes("bank")));
  assert.equal(r.unverified_count, r.holidays.filter((h) => h.unverified === true).length);
  assert.ok(r.sources.length >= 1);
  const sorted = [...r.holidays].map((h) => h.date).sort();
  assert.deepEqual(r.holidays.map((h) => h.date), sorted);
  const f = listHolidays(fx, 2027, "ce", "government");
  assert.equal(f.unverified_count, 1);
});

test("holidays: argument validation", () => {
  assert.throws(() => nextBusinessDay(fx, "2027-01-07", 0, "government"), code("INVALID_ARGS"));
  assert.throws(() => nextBusinessDay(fx, "2027-01-07", 61, "government"), code("INVALID_ARGS"));
  assert.throws(() => nextBusinessDay(fx, "2027-01-07", 1.5, "government"), code("INVALID_ARGS"));
  assert.throws(() => listHolidays(real, 1899, "ce", "bank"), code("INVALID_ARGS"));
  assert.throws(() => listHolidays(real, 2570, "ce", "bank"), code("INVALID_ARGS"));
  assert.throws(() => listHolidays(real, 2027.5, "ce", "bank"), code("INVALID_ARGS"));
  assert.throws(() => isHoliday(real, "2027-02-30", "bank"), code("INVALID_DATE"));
  assert.throws(() => nextBusinessDay(real, "ZZMARKER", 1, "bank"), code("INVALID_DATE"));
});

test("holidays: every output carries data_as_of and the fixed note", () => {
  const outs = [
    isHoliday(real, "2027-01-04", "bank"),
    listHolidays(real, 2027, "ce", "bank"),
    nextBusinessDay(real, "2027-01-04", 2, "bank"),
    isHoliday(fx, "2027-01-08", "government"),
  ];
  for (const o of outs) {
    assert.match(o.data_as_of, /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(o.note, SPECIAL_HOLIDAY_NOTE);
  }
  assert.ok(SPECIAL_HOLIDAY_NOTE.length > 0);
});

test("holidays: data integrity of bundled years", () => {
  for (const y of [Y2026, Y2027]) {
    assert.equal(y.data_as_of, "2026-12-09");
    for (const cal of CALS) assert.equal(typeof y.covered[cal], "boolean");
    const seen = new Set<string>();
    for (const h of y.holidays) {
      assert.ok(Object.hasOwn(y.sources, h.source), `${y.year} ${h.date} source ${h.source}`);
      assert.match(h.date, /^\d{4}-\d{2}-\d{2}$/);
      assert.ok(h.date.startsWith(`${y.year}-`), h.date);
      const d = new Date(`${h.date}T00:00:00Z`);
      assert.equal(d.toISOString().slice(0, 10), h.date, `valid date ${h.date}`);
      assert.ok(h.calendars.length >= 1);
      assert.ok(["fixed", "lunar", "substitute", "special"].includes(h.kind));
      for (const cal of h.calendars) {
        assert.ok(y.covered[cal], `${h.date} listed for uncovered calendar ${cal}`);
        const k = `${cal}:${h.date}`;
        assert.ok(!seen.has(k), `duplicate ${k}`);
        seen.add(k);
      }
    }
    for (const s of Object.values(y.sources)) {
      assert.ok(s.title.length > 0);
      assert.match(s.url, /^https:\/\//);
    }
  }
});

test("holidays: BotApiProvider is a stub that never leaks its token", () => {
  const prev = process.env.BOT_API_TOKEN;
  process.env.BOT_API_TOKEN = "SECRETMARKER";
  try {
    const p = new BotApiProvider();
    assert.throws(() => p.covers(2027, "bank"), code("NOT_IMPLEMENTED"));
    assert.throws(() => p.holidaysFor(2027, "bank"), code("NOT_IMPLEMENTED"));
    try {
      p.covers(2027, "bank");
    } catch (e) {
      assert.ok(e instanceof ThaiMcpError);
      assert.ok(!e.message.includes("SECRETMARKER"));
      assert.ok(!e.th.includes("SECRETMARKER"));
      assert.ok(!JSON.stringify(e).includes("SECRETMARKER"));
    }
    assert.ok(!JSON.stringify(p).includes("SECRETMARKER"));
  } finally {
    if (prev === undefined) delete process.env.BOT_API_TOKEN;
    else process.env.BOT_API_TOKEN = prev;
  }
});

test("YEAR_NOT_COVERED suggests the bank calendar", () => {
  assert.throws(
    () => nextBusinessDay(real, "2026-12-30", 2, "government"),
    (e: unknown) => {
      assert.ok(e instanceof ThaiMcpError);
      assert.equal(e.code, "YEAR_NOT_COVERED");
      assert.ok(e.en.includes('calendar: "bank"'), e.en);
      assert.ok(e.th.includes('calendar: "bank"'), e.th);
      assert.ok(!e.message.includes("2026-12-30") && !e.th.includes("2026-12-30"));
      return true;
    },
  );
});
