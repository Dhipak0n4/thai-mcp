/** Thai withholding tax (ภาษีหัก ณ ที่จ่าย) for payments by a juristic person. Integer satang, half-up rounding. */
import { fromSatang, mulRateHalfUp, toSatang } from "../../core/money.js";
import { convertThaiDate } from "../thai-id-utils/thaiDate.js";
import { WHT, WHT_NAMES, type WhtCategory } from "./data/wht.js";
import { bpToPercent, findPeriod, type Source } from "./types.js";

export type { WhtCategory };
export type Payee = "individual" | "juristic";

export const WHT_MAX_SATANG = 100_000_000_000n; // 1,000,000,000.00 THB
export const WHT_NOTE =
  "Rate for the category you chose. Choosing the category is your decision; this is not tax advice. / " +
  "อัตราตามประเภทที่คุณเลือก การเลือกประเภทเป็นการตัดสินใจของคุณ ไม่ใช่คำแนะนำทางภาษี";

export interface WhtResult {
  rate: string;
  tax: string;
  net_payable: string;
  category_th: string;
  category_en: string;
  source: Source;
  rate_valid_to: string | null;
  data_as_of: string;
  note: string;
}

export function computeWht(amount: string, category: WhtCategory, payee: Payee, date: string, eWht: boolean): WhtResult {
  const iso = convertThaiDate(date, "ce").iso_ce; // throws INVALID_DATE
  const s = toSatang(amount, WHT_MAX_SATANG); // throws INVALID_AMOUNT
  const key = eWht ? `${category}:${payee}:e_wht` : `${category}:${payee}`;
  const p = findPeriod(WHT.periods[key], iso); // throws RATE_NOT_COVERED (also for an unknown key)
  const tax = mulRateHalfUp(s, BigInt(p.rate_bp), 10000n);
  const names = WHT_NAMES[category];
  return {
    rate: bpToPercent(p.rate_bp),
    tax: fromSatang(tax),
    net_payable: fromSatang(s - tax),
    category_th: names.th,
    category_en: names.en,
    source: WHT.sources[p.source]!,
    rate_valid_to: p.valid_to,
    data_as_of: WHT.data_as_of,
    note: WHT_NOTE,
  };
}
