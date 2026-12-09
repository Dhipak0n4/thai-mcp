/** Thai VAT: exclusive or inclusive amounts, integer satang, half-up rounding. */
import { fromSatang, mulRateHalfUp, toSatang } from "../../core/money.js";
import { convertThaiDate } from "../thai-id-utils/thaiDate.js";
import { VAT } from "./data/vat.js";
import { bpToPercent, findPeriod, type Source } from "./types.js";

export const VAT_MAX_SATANG = 100_000_000_000n; // 1,000,000,000.00 THB
export const ROUNDING = "half up to the satang";

export interface VatResult {
  net: string;
  vat: string;
  gross: string;
  rate: string;
  rate_valid_to: string | null;
  source: Source;
  data_as_of: string;
  rounding: string;
}

export function computeVat(amount: string, mode: "exclusive" | "inclusive", date: string): VatResult {
  const iso = convertThaiDate(date, "ce").iso_ce; // throws INVALID_DATE
  const s = toSatang(amount, VAT_MAX_SATANG); // throws INVALID_AMOUNT
  const p = findPeriod(VAT.periods.vat, iso); // throws RATE_NOT_COVERED
  const bp = BigInt(p.rate_bp);
  let net: bigint, vat: bigint, gross: bigint;
  if (mode === "exclusive") {
    net = s;
    vat = mulRateHalfUp(net, bp, 10000n);
    gross = net + vat;
  } else {
    gross = s;
    vat = mulRateHalfUp(gross, bp, 10000n + bp);
    net = gross - vat;
  }
  return {
    net: fromSatang(net),
    vat: fromSatang(vat),
    gross: fromSatang(gross),
    rate: bpToPercent(p.rate_bp),
    rate_valid_to: p.valid_to,
    source: VAT.sources[p.source]!,
    data_as_of: VAT.data_as_of,
    rounding: ROUNDING,
  };
}
