import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { LOCAL_ONLY } from "../../core/annotations.js";
import { toolError, toolResult } from "../../core/errors.js";
import { todayBangkok } from "../../core/money.js";
import { computeVat } from "./vat.js";
import { WHT_CATEGORIES } from "./data/wht.js";
import { computeWht } from "./wht.js";

const SOURCE_SCHEMA = z.object({ title: z.string(), url: z.string(), issued: z.string() });
const NOT_ADVICE = "Arithmetic from published rates, not tax advice. ";

export function registerThaiTax(server: McpServer): void {
  server.registerTool(
    "th_vat",
    {
      title: "Thai VAT (7 %)",
      description:
        "Split an amount into net, VAT and gross at the Thai VAT rate in force on a date (default: today in Bangkok). " +
        "mode exclusive: amount is before VAT; inclusive: amount already includes VAT. " +
        "Money is computed in whole satang, rounded half up. Works offline. " +
        "Rate source: Royal Decrees on the reduced VAT rate listed by the Revenue Department (rd.go.th); " +
        "covers 2024-10-01 to 2027-09-30 — other dates return RATE_NOT_COVERED. " +
        NOT_ADVICE,
      inputSchema: {
        amount: z.string().max(20).describe('Amount in baht, e.g. "1250.50"; commas allowed; at most 2 decimals'),
        mode: z.enum(["exclusive", "inclusive"]).default("exclusive"),
        date: z.string().max(10).optional().describe("YYYY-MM-DD (CE); defaults to today in Asia/Bangkok"),
      },
      outputSchema: {
        net: z.string(),
        vat: z.string(),
        gross: z.string(),
        rate: z.string(),
        rate_valid_to: z.string().nullable(),
        source: SOURCE_SCHEMA,
        data_as_of: z.string(),
        rounding: z.string(),
      },
      annotations: LOCAL_ONLY,
    },
    async ({ amount, mode, date }) => {
      try {
        return toolResult({ ...computeVat(amount, mode, date ?? todayBangkok()) });
      } catch (e) {
        return toolError(e);
      }
    },
  );

  server.registerTool(
    "th_withholding_tax",
    {
      title: "Thai withholding tax",
      description:
        "Withholding tax (ภาษีหัก ณ ที่จ่าย) a company, partnership or other juristic person deducts when it pays a Thai " +
        "individual or company, by payment category, on a date (default: today in Bangkok). e_wht: true uses the " +
        "reduced rate for tax remitted through the e-Withholding Tax system (to 2027-12-31). Works offline. " +
        "Source: Revenue Department order ท.ป.4/2528 as amended (rd.go.th/3479.html); covers payments from 2026-01-01. " +
        "Payments under 1,000 baht per contract need no withholding (clause 12/7). Foundations, associations and " +
        "foreign payees are not covered. " +
        NOT_ADVICE,
      inputSchema: {
        amount: z.string().max(20).describe('Payment before VAT, e.g. "10000.00"; commas allowed; at most 2 decimals'),
        category: z.enum(WHT_CATEGORIES),
        payee: z.enum(["individual", "juristic"]),
        date: z.string().max(10).optional().describe("YYYY-MM-DD (CE); defaults to today in Asia/Bangkok"),
        e_wht: z.boolean().default(false),
      },
      outputSchema: {
        rate: z.string(),
        tax: z.string(),
        net_payable: z.string(),
        category_th: z.string(),
        category_en: z.string(),
        source: SOURCE_SCHEMA,
        rate_valid_to: z.string().nullable(),
        data_as_of: z.string(),
        note: z.string(),
      },
      annotations: LOCAL_ONLY,
    },
    async ({ amount, category, payee, date, e_wht }) => {
      try {
        return toolResult({ ...computeWht(amount, category, payee, date ?? todayBangkok(), e_wht) });
      } catch (e) {
        return toolError(e);
      }
    },
  );
}
