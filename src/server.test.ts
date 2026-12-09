import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { createServer, selectConnectors } from "./server.js";

async function connect(allowlist?: string) {
  const server = createServer(allowlist);
  const client = new Client({ name: "test", version: "0" });
  const [a, b] = InMemoryTransport.createLinkedPair();
  await Promise.all([server.connect(a), client.connect(b)]);
  return client;
}

test("lists all tools, all read-only and offline", async () => {
  const client = await connect();
  const { tools } = await client.listTools();
  assert.deepEqual(
    tools.map((t) => t.name).sort(),
    ["th_baht_text", "th_date_convert", "th_promptpay_payload", "th_validate_id"],
  );
  for (const t of tools) {
    assert.equal(t.annotations?.readOnlyHint, true, t.name);
    assert.equal(t.annotations?.openWorldHint, false, t.name);
  }
});

test("allowlist limits tools and rejects unknown names", async () => {
  const client = await connect("promptpay-qr");
  const { tools } = await client.listTools();
  assert.deepEqual(tools.map((t) => t.name), ["th_promptpay_payload"]);
  assert.throws(() => selectConnectors("promptpay-qr,typo"), /Unknown connector/);
});

test("validate_id returns masked id and never the raw id", async () => {
  const client = await connect();
  const raw = "1101700207030";
  const r = await client.callTool({ name: "th_validate_id", arguments: { id: raw } });
  const text = JSON.stringify(r);
  assert.ok(!text.includes(raw));
  assert.ok(text.includes("*********7030"));
});

test("errors are tool errors without input echo", async () => {
  const client = await connect();
  const r = await client.callTool({ name: "th_promptpay_payload", arguments: { target: "0812345678", amount: "5000000" } });
  assert.equal(r.isError, true);
  assert.ok(!JSON.stringify(r).includes("0812345678"));
});

test("schema rejects oversized input", async () => {
  const client = await connect();
  const r = await client.callTool({ name: "th_baht_text", arguments: { amount: "1".repeat(1000) } });
  assert.equal(r.isError, true);
});
