import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { toolError, toolResult } from "../../core/errors.js";
import { digitsOnly, mask } from "../../core/mask.js";
import { bahtText } from "./bahtText.js";
import { convertThaiDate } from "./thaiDate.js";
import { checkThaiId } from "./thaiId.js";

const LOCAL_ONLY = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };

export function registerThaiIdUtils(server: McpServer): void {
  server.registerTool(
    "th_validate_id",
    {
      title: "Validate Thai ID",
      description:
        "Check whether a 13-digit Thai citizen ID or juristic/tax ID has a valid check digit. " +
        "Works offline. Does not look the person or company up and does not prove the ID exists. " +
        "The ID is returned masked.",
      inputSchema: { id: z.string().max(32).describe("13-digit ID; dashes and spaces are ignored") },
      outputSchema: {
        valid: z.boolean(),
        kind: z.enum(["citizen", "juristic"]).nullable(),
        reason: z.enum(["ok", "length", "checksum", "leading_digit"]),
        id_masked: z.string(),
      },
      annotations: LOCAL_ONLY,
    },
    async ({ id }) => {
      try {
        const r = checkThaiId(id);
        return toolResult({ ...r, id_masked: mask(digitsOnly(id)) });
      } catch (e) {
        return toolError(e);
      }
    },
  );

  server.registerTool(
    "th_baht_text",
    {
      title: "Amount to Thai baht text",
      description:
        'Write an amount in Thai words as used on receipts and cheques, e.g. "1234.56" -> ' +
        '"หนึ่งพันสองร้อยสามสิบสี่บาทห้าสิบหกสตางค์". Pass the amount as a string.',
      inputSchema: { amount: z.string().max(24).describe('Amount, e.g. "1250.50"; commas allowed') },
      outputSchema: { text: z.string() },
      annotations: LOCAL_ONLY,
    },
    async ({ amount }) => {
      try {
        return toolResult({ text: bahtText(amount) });
      } catch (e) {
        return toolError(e);
      }
    },
  );

  server.registerTool(
    "th_date_convert",
    {
      title: "Convert Thai Buddhist-era dates",
      description:
        "Convert a date between the Christian era (CE) and the Thai Buddhist era (BE = CE + 543) " +
        "and format it in Thai, e.g. 2026-12-09 -> 9 ธันวาคม 2569.",
      inputSchema: {
        date: z.string().max(10).describe("YYYY-MM-DD"),
        era: z.enum(["ce", "be"]).default("ce").describe("Era of the input year"),
      },
      outputSchema: {
        iso_ce: z.string(),
        year_ce: z.number(),
        year_be: z.number(),
        weekday_th: z.string(),
        long_th: z.string(),
        short_th: z.string(),
      },
      annotations: LOCAL_ONLY,
    },
    async ({ date, era }) => {
      try {
        return toolResult({ ...convertThaiDate(date, era) });
      } catch (e) {
        return toolError(e);
      }
    },
  );
}
