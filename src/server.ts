import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerPromptPayQr } from "./connectors/promptpay-qr/index.js";
import { registerThaiIdUtils } from "./connectors/thai-id-utils/index.js";
import { registerThaiAddress } from "./connectors/thai-address/index.js";
import { registerThaiHolidays } from "./connectors/thai-holidays/index.js";
import { registerThaiTax } from "./connectors/thai-tax/index.js";

export const VERSION = "0.2.0";

const CONNECTORS: Record<string, (s: McpServer) => void> = {
  "thai-id-utils": registerThaiIdUtils,
  "promptpay-qr": registerPromptPayQr,
  "thai-address": registerThaiAddress,
  "thai-holidays": registerThaiHolidays,
  "thai-tax": registerThaiTax,
};

/**
 * Pick connectors from a comma-separated allowlist (THAI_MCP_CONNECTORS).
 * Unset = all. Unknown names are rejected so a typo cannot silently enable nothing.
 */
export function selectConnectors(allowlist: string | undefined): string[] {
  const all = Object.keys(CONNECTORS);
  if (allowlist === undefined || allowlist.trim() === "") return all;
  const wanted = allowlist.split(",").map((s) => s.trim()).filter(Boolean);
  const unknown = wanted.filter((w) => !all.includes(w));
  if (unknown.length > 0) {
    throw new Error(`Unknown connector(s) in THAI_MCP_CONNECTORS: ${unknown.join(", ")}. Known: ${all.join(", ")}`);
  }
  return [...new Set(wanted)];
}

export function createServer(allowlist?: string): McpServer {
  const server = new McpServer({ name: "thai-mcp", version: VERSION });
  for (const name of selectConnectors(allowlist)) CONNECTORS[name]!(server);
  return server;
}
