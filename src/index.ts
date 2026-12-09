#!/usr/bin/env node
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createServer } from "./server.js";

// stdout carries the MCP protocol; diagnostics go to stderr only and never include tool inputs.
async function main(): Promise<void> {
  const server = createServer(process.env.THAI_MCP_CONNECTORS);
  await server.connect(new StdioServerTransport());
}

main().catch((err: unknown) => {
  process.stderr.write(`thai-mcp failed to start: ${err instanceof Error ? err.message : "unknown error"}\n`);
  process.exit(1);
});
