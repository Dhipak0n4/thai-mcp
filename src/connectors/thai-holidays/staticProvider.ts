import { Y2026 } from "./data/y2026.js";
import { Y2027 } from "./data/y2027.js";
import { yearNotCovered, type HolidayProvider } from "./provider.js";
import type { Calendar, Holiday, Source, YearData } from "./types.js";

/** Holiday provider backed by the bundled, hand-transcribed year files. No network. */
export class StaticProvider implements HolidayProvider {
  readonly id = "static";
  private readonly years = new Map<number, YearData>();

  constructor(years: readonly YearData[]) {
    for (const y of years) this.years.set(y.year, y);
  }

  covers(year: number, cal: Calendar): boolean {
    return this.years.get(year)?.covered[cal] === true;
  }

  private get(year: number, cal: Calendar): YearData {
    const y = this.years.get(year);
    if (!y || !y.covered[cal]) throw yearNotCovered(this.coveredYears(cal));
    return y;
  }

  holidaysFor(year: number, cal: Calendar): readonly Holiday[] {
    return this.get(year, cal)
      .holidays.filter((h) => h.calendars.includes(cal))
      .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  }

  yearMeta(year: number, cal: Calendar): { data_as_of: string; sources: Readonly<Record<string, Source>> } {
    const y = this.get(year, cal);
    return { data_as_of: y.data_as_of, sources: y.sources };
  }

  coveredYears(cal: Calendar): number[] {
    return [...this.years.values()].filter((y) => y.covered[cal]).map((y) => y.year).sort((a, b) => a - b);
  }
}

export const staticProvider = new StaticProvider([Y2026, Y2027]);
