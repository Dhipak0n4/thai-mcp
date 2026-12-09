import { test } from "node:test";
import assert from "node:assert/strict";
import { ThaiMcpError } from "../core/errors.js";
import { mulberry32 } from "../core/prng.js";
import { normalizeText, tokenizeAddress } from "./thai-address/normalize.js";
import { parseAddress, FREE_TEXT_MAX } from "./thai-address/parse.js";
import { lookupPostcode, listDistricts } from "./thai-address/lookup.js";
import { isHoliday, listHolidays, nextBusinessDay } from "./thai-holidays/businessDay.js";
import { staticProvider } from "./thai-holidays/staticProvider.js";
import { toSatang } from "../core/money.js";
import { computeVat } from "./thai-tax/vat.js";
import { computeWht } from "./thai-tax/wht.js";
import { WHT_CATEGORIES } from "./thai-tax/data/wht.js";

const parsedN = Number.parseInt(process.env.THAI_MCP_FUZZ_N ?? "", 10);
const N = Number.isInteger(parsedN) && parsedN > 0 ? parsedN : 100000;
const SEED = 20261209;

type Rng = () => number;
const pick = <T>(r: Rng, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)] as T;
const int = (r: Rng, lo: number, hi: number): number => lo + Math.floor(r() * (hi - lo + 1));

const THAI = "กขคงจฉชซญดตถทธนบปผฝพฟภมยรลวศษสหฬอฮะัาำิีึืุูเแโใไ็่้๊๋์๐๑๒๓๔๕๖๗๘๙";
const ASCII = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 ,-_()#:;";
const ABBR = [
  "ต.", "อ.", "จ.", "ถ.", "ซ.", "ม.", "ซอย", "ถนน", "หมู่", "หมู่ที่", "ตำบล", "อำเภอ", "จังหวัด", "แขวง", "เขต",
  "กทม.", "กรุงเทพมหานคร", "กรุงเทพ", "ปทุมธานี", "เมือง", "คลองหลวง", "คลองหนึ่ง", "10110", "12120", "Bangkok",
  "Mueang", "Khlong Luang", "Pathum Thani", "หมู่บ้าน", "อาคาร", "คอนโด", "โครงการ", "ต", "อ", "จ", "ซ", "ม",
];
const SPECIAL = [
  "😀", "🇹🇭", "👨‍👩‍👧", "​", "‌", "‍", "﻿", " ", " ", "\0", "\ud800", "\udc00", "\ud83d",
  "ััั", "́", "\t", "\n", "\r", "<script>", "'; DROP", "../", "%00", "ﬁ", "Ⅻ", "１２３", "‮",
];
const PUNCT = [".", "/", ".", "/", "-", " ", " ", " "];

function str(r: Rng): string {
  const len = r() < 0.05 ? 0 : r() < 0.1 ? int(r, 500, 600) : int(r, 1, 120);
  let s = "";
  while (s.length < len) {
    const x = r();
    if (x < 0.35) s += THAI[int(r, 0, THAI.length - 1)];
    else if (x < 0.5) s += ASCII[int(r, 0, ASCII.length - 1)];
    else if (x < 0.62) s += pick(r, PUNCT);
    else if (x < 0.82) s += pick(r, ABBR) + (r() < 0.5 ? " " : "");
    else if (x < 0.9) s += String(int(r, 0, 99999));
    else s += pick(r, SPECIAL);
  }
  return s.slice(0, 600);
}

const DATE_BAD = [
  "", "2026-02-30", "2026-13-01", "2026-00-10", "2026-1-1", "2026/12/09", "20261209", "abc", "2026-12-09T00:00", "0000-00-00",
  "9999-12-31", "0001-01-01", "1969-12-31", "2026-12-32", " 2026-12-09", "2026-12-09 ", "２０２６-１２-０９", "-2026-12-09", "NaN",
];
function dateStr(r: Rng): string {
  const x = r();
  if (x < 0.55) {
    const y = pick(r, [2025, 2026, 2026, 2027, 2027, 2028, 2030]);
    return `${y}-${String(int(r, 1, 12)).padStart(2, "0")}-${String(int(r, 1, 31)).padStart(2, "0")}`;
  }
  if (x < 0.75) return pick(r, DATE_BAD);
  return str(r).slice(0, 12);
}

const NS = [0, 1, 2, 3, 59, 60, 61, 100, -1, -100, 1.5, NaN, Infinity, -Infinity, Number.MAX_SAFE_INTEGER, 2 ** 31];
const num = (r: Rng): number => (r() < 0.6 ? int(r, -5, 70) : pick(r, NS));
const YEARS = [2025, 2026, 2027, 2028, 2569, 2570, 2571, 0, -1, 1, 9999, 10000, NaN, Infinity, 1.5, Number.MAX_SAFE_INTEGER];
const year = (r: Rng): number => (r() < 0.5 ? pick(r, YEARS) : int(r, 1990, 2100));

/** Runs fn N times; anything thrown that is not a ThaiMcpError fails. Message never contains the input. */
function fuzz(name: string, fn: (r: Rng) => void): void {
  test(`fuzz ${name} (N=${N})`, () => {
    const r = mulberry32(SEED);
    for (let i = 0; i < N; i++) {
      try {
        fn(r);
      } catch (e) {
        if (e instanceof ThaiMcpError) continue;
        const kind = e instanceof Error ? e.constructor.name : typeof e;
        assert.fail(`fuzz failure: seed=${SEED} function=${name} index=${i} thrown=${kind}`);
      }
    }
  });
}

const CALS = ["government", "bank"] as const;

fuzz("normalizeText", (r) => {
  const out = normalizeText(str(r));
  assert.equal(typeof out, "string");
});
fuzz("tokenizeAddress", (r) => {
  assert.ok(Array.isArray(tokenizeAddress(str(r))));
});
fuzz("parseAddress", (r) => {
  const p = parseAddress(str(r));
  for (const f of ["house_no", "moo", "soi", "road", "building_or_village"] as const) {
    const v = p[f];
    if (v !== null && v.length > FREE_TEXT_MAX) assert.fail(`fuzz failure: seed=${SEED} field=${f} exceeds FREE_TEXT_MAX`);
  }
});
fuzz("lookupPostcode", (r) => {
  lookupPostcode(r() < 0.5 ? String(int(r, 0, 99999)).padStart(5, "0") : str(r));
});
fuzz("listDistricts", (r) => {
  const q: { province?: string; district?: string } = {};
  const x = r();
  if (x < 0.8) q.province = r() < 0.5 ? pick(r, ABBR) : str(r);
  if (x > 0.5) q.district = r() < 0.5 ? pick(r, ABBR) : str(r);
  listDistricts(q);
});
fuzz("isHoliday", (r) => {
  isHoliday(staticProvider, dateStr(r), pick(r, CALS));
});
fuzz("listHolidays", (r) => {
  listHolidays(staticProvider, year(r), pick(r, ["ce", "be"] as const), pick(r, CALS));
});
fuzz("nextBusinessDay", (r) => {
  nextBusinessDay(staticProvider, dateStr(r), num(r), pick(r, CALS));
});

const AMOUNTS = ["0", "0.01", "0.5", "1", "1,000.00", "999999999.99", "1000000000.00", "1000000000.01", "1.234", "-1", "", " 7 ", "๑๒", "1e3", ".5"];
const amount = (r: Rng): string =>
  r() < 0.4 ? pick(r, AMOUNTS) : r() < 0.7 ? `${int(r, 0, 99999999)}.${String(int(r, 0, 99)).padStart(2, "0")}` : str(r).slice(0, 20);
const taxDate = (r: Rng): string => (r() < 0.7 ? `${int(r, 2024, 2028)}-${String(int(r, 1, 12)).padStart(2, "0")}-${String(int(r, 1, 28)).padStart(2, "0")}` : dateStr(r));
const satang = (s: string): bigint => BigInt(s.replace(".", ""));

fuzz("toSatang", (r) => {
  const out = toSatang(amount(r), 100_000_000_000n);
  assert.ok(out >= 0n && out <= 100_000_000_000n);
});

fuzz("computeVat", (r) => {
  const v = computeVat(amount(r), r() < 0.5 ? "exclusive" : "inclusive", taxDate(r));
  assert.equal(satang(v.net) + satang(v.vat), satang(v.gross));
});

fuzz("computeWht", (r) => {
  const a = amount(r);
  const w = computeWht(a, pick(r, WHT_CATEGORIES), r() < 0.5 ? "individual" : "juristic", taxDate(r), r() < 0.5);
  assert.equal(satang(w.tax) + satang(w.net_payable), toSatang(a, 100_000_000_000n));
});
