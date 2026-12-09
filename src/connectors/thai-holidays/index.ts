import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { LOCAL_ONLY } from "../../core/annotations.js";
import { toolError, toolResult } from "../../core/errors.js";
import { isHoliday, listHolidays, nextBusinessDay } from "./businessDay.js";
import { staticProvider } from "./staticProvider.js";
import { Y2026 } from "./data/y2026.js";
import { Y2027 } from "./data/y2027.js";

const calendar = z
  .enum(["government", "bank"])
  .default("government")
  .describe("government = Cabinet annual public holidays for civil servants; bank = BOT financial-institution holidays");
const kind = z.enum(["fixed", "lunar", "substitute", "special"]);
const dateIn = z.string().max(10).describe("Date YYYY-MM-DD, Christian era (CE)");

const DATA_AS_OF = [Y2026, Y2027].map((y) => y.data_as_of).sort()[0]!;
const COVERAGE = [Y2026, Y2027]
  .map((y) => `${y.year}: government ${y.covered.government ? "yes" : "no"}, bank ${y.covered.bank ? "yes" : "no"}`)
  .join("; ");
const ABOUT =
  `Works offline from data transcribed by hand from Thai government announcements (Cabinet / Secretariat of the ` +
  `Cabinet, Royal Gazette, Bank of Thailand); data_as_of ${DATA_AS_OF}. Coverage: ${COVERAGE}. ` +
  `Uncovered years or calendars return YEAR_NOT_COVERED. Special holidays announced after data_as_of are not ` +
  `included. Days marked unverified (confirmed only by news media) are still treated as holidays by ` +
  `th_next_business_day. Saturday and Sunday are never business days.`;

const holidayRef = z.object({ name_th: z.string(), name_en: z.string(), kind, unverified: z.boolean() });

export function registerThaiHolidays(server: McpServer): void {
  server.registerTool(
    "th_is_holiday",
    {
      title: "Is this a Thai holiday?",
      description: "Check whether a date is a weekend, a holiday or a business day in the Thai government or bank calendar. " + ABOUT,
      inputSchema: { date: dateIn, calendar },
      outputSchema: {
        date: z.string(),
        calendar: z.enum(["government", "bank"]),
        weekday_th: z.string(),
        is_weekend: z.boolean(),
        is_holiday: z.boolean(),
        is_business_day: z.boolean(),
        holidays: z.array(holidayRef),
        data_as_of: z.string(),
        note: z.string(),
      },
      annotations: LOCAL_ONLY,
    },
    async ({ date, calendar }) => {
      try {
        return toolResult({ ...isHoliday(staticProvider, date, calendar) });
      } catch (e) {
        return toolError(e);
      }
    },
  );

  server.registerTool(
    "th_list_holidays",
    {
      title: "List Thai holidays for a year",
      description:
        "List the holidays of one year (CE or Buddhist era) in the Thai government or bank calendar, with sources " +
        "and the number of unverified days. " +
        ABOUT,
      inputSchema: {
        year: z.number().int().describe("Year, e.g. 2027 (CE) or 2570 (BE)"),
        era: z.enum(["ce", "be"]).default("ce").describe("Era of the year"),
        calendar,
      },
      outputSchema: {
        year_ce: z.number(),
        year_be: z.number(),
        calendar: z.enum(["government", "bank"]),
        holidays: z.array(
          z.object({
            date: z.string(),
            name_th: z.string(),
            name_en: z.string(),
            calendars: z.array(z.enum(["government", "bank"])),
            kind,
            source: z.string(),
            unverified: z.literal(true).optional(),
          }),
        ),
        unverified_count: z.number(),
        sources: z.array(z.object({ title: z.string(), url: z.string(), issued: z.string() })),
        data_as_of: z.string(),
        note: z.string(),
      },
      annotations: LOCAL_ONLY,
    },
    async ({ year, era, calendar }) => {
      try {
        return toolResult({ ...listHolidays(staticProvider, year, era, calendar) });
      } catch (e) {
        return toolError(e);
      }
    },
  );

  server.registerTool(
    "th_next_business_day",
    {
      title: "Next Thai business day",
      description:
        "Return the n-th business day strictly after a date in the Thai government or bank calendar, listing the " +
        "weekend and holiday dates skipped. relied_on_unverified is true when an unverified day was skipped. " +
        ABOUT,
      inputSchema: {
        date: dateIn,
        n: z.number().int().min(1).max(60).default(1).describe("How many business days ahead (1–60)"),
        calendar,
      },
      outputSchema: {
        from: z.string(),
        n: z.number(),
        calendar: z.enum(["government", "bank"]),
        date: z.string(),
        skipped: z.array(z.object({ date: z.string(), reason: z.enum(["weekend", "holiday"]) })),
        relied_on_unverified: z.boolean(),
        data_as_of: z.string(),
        note: z.string(),
      },
      annotations: LOCAL_ONLY,
    },
    async ({ date, n, calendar }) => {
      try {
        return toolResult({ ...nextBusinessDay(staticProvider, date, n, calendar) });
      } catch (e) {
        return toolError(e);
      }
    },
  );
}
