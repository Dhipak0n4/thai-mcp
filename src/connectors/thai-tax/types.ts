import { ThaiMcpError } from "../../core/errors.js";
import type { Source } from "../thai-holidays/types.js";

export type { Source };

/** One rate valid over a date range (inclusive, YYYY-MM-DD CE). rate_bp: basis points, 700 = 7 %. */
export interface RatePeriod {
  rate_bp: number;
  valid_from: string;
  valid_to: string | null;
  source: string; // key into TaxData.sources
}

export interface TaxData<K extends string = string> {
  /** Date the data was last checked against its sources. */
  data_as_of: string;
  sources: Record<string, Source>;
  periods: Record<K, RatePeriod[]>;
}

/** Fixed text, never the requested date. */
export function rateNotCovered(): ThaiMcpError {
  return new ThaiMcpError(
    "RATE_NOT_COVERED",
    "ไม่มีอัตราภาษีที่อ้างอิงประกาศทางการได้สำหรับวันที่หรือกรณีนี้ในข้อมูล",
    "No officially sourced tax rate for this date or case in the bundled data",
  );
}

export function findPeriod(periods: readonly RatePeriod[] | undefined, iso: string): RatePeriod {
  const p = periods?.find((x) => x.valid_from <= iso && (x.valid_to === null || iso <= x.valid_to));
  if (!p) throw rateNotCovered();
  return p;
}

/** 700 → "7", 150 → "1.5" */
export function bpToPercent(bp: number): string {
  return String(bp / 100);
}
