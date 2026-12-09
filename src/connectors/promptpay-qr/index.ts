import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { toolError, toolResult } from "../../core/errors.js";
import { MAX_AMOUNT, promptPayPayload } from "./payload.js";

export function registerPromptPayQr(server: McpServer): void {
  server.registerTool(
    "th_promptpay_payload",
    {
      title: "PromptPay QR payload",
      description:
        "Build the text payload of a Thai QR (PromptPay) code that asks a payer to send money to a " +
        "mobile number, citizen ID, tax ID or e-wallet ID. Render the payload as a QR image to show it. " +
        "It only requests a payment; it cannot move money. Always show the payee and amount to the " +
        `user before sharing the code. Amount limit: ${MAX_AMOUNT} THB.`,
      inputSchema: {
        target: z.string().max(32).describe("Payee: 10-digit mobile, 13-digit ID, or 15-digit e-wallet ID"),
        amount: z
          .string()
          .max(16)
          .optional()
          .describe('Amount in THB as a string, e.g. "150.00". Omit for a reusable code without amount.'),
      },
      outputSchema: {
        payload: z.string(),
        target_type: z.enum(["mobile", "national_id", "tax_id", "ewallet"]),
        amount: z.string().nullable(),
        reusable: z.boolean(),
      },
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    async ({ target, amount }) => {
      try {
        return toolResult({ ...promptPayPayload(target, amount) });
      } catch (e) {
        return toolError(e);
      }
    },
  );
}
