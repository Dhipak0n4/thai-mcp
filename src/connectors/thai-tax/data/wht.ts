/*
 * Thai withholding-tax rates for payments made by a company, partnership or other juristic person.
 * Transcribed by hand on 2026-12-09 from the consolidated text of คำสั่งกรมสรรพากร ที่ ท.ป.4/2528
 * (with amendments up to ท.ป.371/2569, in force from 1 Jan 2569) at https://www.rd.go.th/3479.html:
 *
 *  service           ข้อ 8  ค่าจ้างทำของ          (1) individual 3.0  (2) juristic 3.0   e-WHT (1/2),(2/2) 1.0
 *  professional_fee  ข้อ 7  วิชาชีพอิสระ 40(6)     (1) individual or juristic 3.0       e-WHT (1/2) 1.0
 *  rent              ข้อ 6  ค่าเช่าทรัพย์สิน 40(5)(ก) (1) individual 5.0  (2) juristic 5.0   e-WHT (1/1),(2/1) 1.0
 *  advertising       ข้อ 10 ค่าโฆษณา              individual or juristic 2.0             e-WHT ข้อ 10/1 1.0
 *  transport         ข้อ 12/4 ค่าขนส่ง (not public transport fares) (1) individual 1.0 (2) juristic 1.0; no e-WHT clause
 *  prize             ข้อ 12/2 รางวัลส่งเสริมการขาย   (1) individual 3.0  (2) juristic 3.0   e-WHT (1/2),(2/2) 1.0
 *
 * e-WHT reduced rates apply to payments from 1 Jan 2566 to 31 Dec 2570 when the tax is remitted through the
 * e-Withholding Tax system (มาตรา 3 ปัณรส). Only the text as amended by ท.ป.371/2569 was read, so coverage starts
 * 2026-01-01; earlier dates return RATE_NOT_COVERED. Foundations/associations (10 %), foreign payees and the
 * special cases in each clause (ship charter, leasing, gems) are not modelled. ข้อ 12/7: no withholding is
 * required when the contract amount is below 1,000 baht. No category was dropped.
 */
import type { TaxData } from "../types.js";

export type WhtCategory = "service" | "professional_fee" | "rent" | "advertising" | "transport" | "prize";
export const WHT_CATEGORIES = ["service", "professional_fee", "rent", "advertising", "transport", "prize"] as const;

export const WHT_NAMES: Record<WhtCategory, { th: string; en: string }> = {
  service: { th: "ค่าจ้างทำของ / ค่าบริการ", en: "Contract work / services" },
  professional_fee: { th: "ค่าวิชาชีพอิสระ", en: "Professional fees" },
  rent: { th: "ค่าเช่าทรัพย์สิน", en: "Rent of property" },
  advertising: { th: "ค่าโฆษณา", en: "Advertising" },
  transport: { th: "ค่าขนส่ง (ไม่รวมค่าโดยสารขนส่งสาธารณะ)", en: "Transport (excluding public transport fares)" },
  prize: { th: "รางวัล ส่วนลด หรือประโยชน์จากการส่งเสริมการขาย", en: "Sales-promotion prizes and benefits" },
};

const FROM = "2026-01-01";
const E_TO = "2027-12-31";
const std = (bp: number) => [{ rate_bp: bp, valid_from: FROM, valid_to: null, source: "tp4" }];
const ewht = [{ rate_bp: 100, valid_from: FROM, valid_to: E_TO, source: "tp4" }];

export const WHT: TaxData = {
  data_as_of: "2026-12-09",
  sources: {
    tp4: {
      title: "คำสั่งกรมสรรพากร ที่ ท.ป.4/2528 (แก้ไขเพิ่มเติมถึง ท.ป.371/2569)",
      url: "https://www.rd.go.th/3479.html",
      issued: "1985-09-26 (amended; ท.ป.371/2569 in force from 2026-01-01)",
    },
  },
  periods: {
    "service:individual": std(300),
    "service:juristic": std(300),
    "service:individual:e_wht": ewht,
    "service:juristic:e_wht": ewht,
    "professional_fee:individual": std(300),
    "professional_fee:juristic": std(300),
    "professional_fee:individual:e_wht": ewht,
    "professional_fee:juristic:e_wht": ewht,
    "rent:individual": std(500),
    "rent:juristic": std(500),
    "rent:individual:e_wht": ewht,
    "rent:juristic:e_wht": ewht,
    "advertising:individual": std(200),
    "advertising:juristic": std(200),
    "advertising:individual:e_wht": ewht,
    "advertising:juristic:e_wht": ewht,
    "transport:individual": std(100),
    "transport:juristic": std(100),
    "prize:individual": std(300),
    "prize:juristic": std(300),
    "prize:individual:e_wht": ewht,
    "prize:juristic:e_wht": ewht,
  },
};
