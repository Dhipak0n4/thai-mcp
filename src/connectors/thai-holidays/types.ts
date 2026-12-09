export type Calendar = "government" | "bank";

export interface Holiday {
  date: string; // YYYY-MM-DD (CE)
  name_th: string;
  name_en: string;
  calendars: Calendar[];
  kind: "fixed" | "lunar" | "substitute" | "special";
  source: string; // key into the year's sources
  unverified?: true; // date confirmed only by non-government media
}

export interface Source {
  title: string;
  url: string;
  issued: string;
}

export interface YearData {
  year: number;
  /** Date this year file was last checked against its sources. */
  data_as_of: string;
  sources: Record<string, Source>;
  /** false = no official announcement for that calendar/year: the tools refuse it. */
  covered: Record<Calendar, boolean>;
  holidays: Holiday[];
}
