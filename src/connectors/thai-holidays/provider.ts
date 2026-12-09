import { ThaiMcpError } from "../../core/errors.js";
import type { Calendar, Holiday, Source } from "./types.js";

export interface HolidayProvider {
  id: string;
  covers(year: number, cal: Calendar): boolean;
  /** Throws YEAR_NOT_COVERED when !covers(year, cal). */
  holidaysFor(year: number, cal: Calendar): readonly Holiday[];
  /** Sources and data_as_of of a covered year. Throws YEAR_NOT_COVERED otherwise. */
  yearMeta(year: number, cal: Calendar): { data_as_of: string; sources: Readonly<Record<string, Source>> };
}

/** Fixed text; may list covered years taken from bundled data, never the requested input. */
export function yearNotCovered(coveredYears: readonly number[]): ThaiMcpError {
  const list = coveredYears.length > 0 ? coveredYears.join(", ") : "none";
  return new ThaiMcpError(
    "YEAR_NOT_COVERED",
    `ยังไม่มีประกาศวันหยุดอย่างเป็นทางการของปีและปฏิทินนี้ในข้อมูล (ปี ค.ศ. ที่มีข้อมูล: ${list}) ถ้าต้องการวันหยุดธนาคาร ให้ใช้ calendar: "bank"`,
    `No official holiday announcement for this year and calendar in the bundled data (covered CE years: ${list}). ` +
      `Try calendar: "bank" if bank holidays are what you need.`,
  );
}
