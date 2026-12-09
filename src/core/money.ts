/** Money as integer satang (bigint). No floating point touches an amount. */
import { ThaiMcpError } from "./errors.js";

/** Digits, or digits grouped by commas in threes ("1,250"), then up to 2 decimals. "12,50" is rejected, not read as 1250. */
const AMOUNT = /^(\d+|\d{1,3}(?:,\d{3})+)(?:\.(\d{1,2}))?$/;

/** Parse "1,250.50" into 125050n. Thousands commas and outer spaces allowed; Arabic digits only; at most 2 decimals. */
export function toSatang(amount: string, max: bigint): bigint {
  const m = AMOUNT.exec(amount.trim());
  if (!m) {
    throw new ThaiMcpError(
      "INVALID_AMOUNT",
      "จำนวนเงินต้องเป็นตัวเลขอารบิก ทศนิยมไม่เกิน 2 ตำแหน่ง เช่น 1250.50",
      "Amount must be Arabic digits with at most 2 decimals, e.g. 1250.50",
    );
  }
  const satang = BigInt(m[1]!.replace(/,/g, "")) * 100n + BigInt((m[2] ?? "").padEnd(2, "0"));
  if (satang > max) {
    throw new ThaiMcpError("INVALID_AMOUNT", "จำนวนเงินเกินกว่าที่รองรับ", "Amount is above the supported maximum");
  }
  return satang;
}

/** 125050n → "1250.50" */
export function fromSatang(n: bigint): string {
  const s = n.toString().padStart(3, "0");
  return `${s.slice(0, -2)}.${s.slice(-2)}`;
}

/** round_half_up(s × numer / denom) for non-negative values. */
export function mulRateHalfUp(s: bigint, numer: bigint, denom: bigint): bigint {
  return (2n * s * numer + denom) / (2n * denom);
}

/** Today's date (YYYY-MM-DD) in Asia/Bangkok, which is UTC+7 all year. */
export function todayBangkok(now: Date = new Date()): string {
  return new Date(now.getTime() + 7 * 3600_000).toISOString().slice(0, 10);
}
