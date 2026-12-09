import { ThaiMcpError } from "../../core/errors.js";
import type { HolidayProvider } from "./provider.js";
import type { Calendar, Holiday, Source } from "./types.js";

function notImplemented(): ThaiMcpError {
  return new ThaiMcpError(
    "NOT_IMPLEMENTED",
    "ยังไม่รองรับการดึงวันหยุดจาก API ของ ธปท.",
    "The BOT holiday API provider is not implemented yet",
  );
}

/**
 * Placeholder for the Bank of Thailand API Portal "Financial Institutions' Holidays" API
 * (portal.api.bot.or.th, bank calendar only). NOT registered anywhere in v0.2.0.
 *
 * TODO: implement against the BOT "Financial Institutions' Holidays" endpoint once the owner
 * has a BOT API Portal account and has read its terms (redistribution / caching). It would
 * send the token in the request header and map each returned date to a Holiday in the "bank"
 * calendar. Government holidays are not in that API.
 *
 * The token is read from BOT_API_TOKEN only here, kept in a private field, and never logged,
 * returned, or accepted as a tool argument.
 */
export class BotApiProvider implements HolidayProvider {
  readonly id = "bot-api";
  readonly #token: string | undefined;

  constructor() {
    this.#token = process.env.BOT_API_TOKEN;
  }

  /** True when a token was configured; the token itself is never exposed. */
  get hasToken(): boolean {
    return this.#token !== undefined && this.#token !== "";
  }

  covers(_year: number, _cal: Calendar): boolean {
    throw notImplemented();
  }

  holidaysFor(_year: number, _cal: Calendar): readonly Holiday[] {
    throw notImplemented();
  }

  yearMeta(_year: number, _cal: Calendar): { data_as_of: string; sources: Readonly<Record<string, Source>> } {
    throw notImplemented();
  }
}
