import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { createServer } from "./server.js";

/** One valid argument object per tool. Every tool must be listed here. */
export const EXAMPLES: Record<string, Record<string, unknown>> = {
  th_validate_id: { id: "1101700207030" },
  th_baht_text: { amount: "1234.56" },
  th_date_convert: { date: "2026-12-09" },
  th_promptpay_payload: { target: "0812345678", amount: "150.00" },
  th_parse_address: { address: "99/1 หมู่ 4 ต.คลองหนึ่ง อ.คลองหลวง จ.ปทุมธานี 12120" },
  th_lookup_postcode: { postcode: "10110" },
  th_list_districts: { province: "กทม." },
  th_is_holiday: { date: "2027-01-01", calendar: "bank" },
  th_list_holidays: { year: 2027, calendar: "bank" },
  th_next_business_day: { date: "2027-01-01", n: 3, calendar: "bank" },
  th_vat: { amount: "1000.00", mode: "exclusive", date: "2026-12-09" },
  th_withholding_tax: { amount: "10000.00", category: "service", payee: "juristic", date: "2026-12-09" },
};

test("every tool result matches its outputSchema", async () => {
  const server = createServer();
  const client = new Client({ name: "conformance", version: "0" });
  const [a, b] = InMemoryTransport.createLinkedPair();
  await Promise.all([server.connect(a), client.connect(b)]);
  // listTools caches each tool's outputSchema; from then on Client.callTool (SDK 1.32) validates
  // structuredContent against it and throws on a mismatch, so each call below is the schema check.
  const { tools } = await client.listTools();
  assert.deepEqual(tools.map((t) => t.name).sort(), Object.keys(EXAMPLES).sort());
  for (const t of tools) {
    assert.ok(t.outputSchema, `${t.name} declares an outputSchema`);
    const res = await client.callTool({ name: t.name, arguments: EXAMPLES[t.name] });
    assert.ok(!res.isError, `${t.name} returned isError`);
    assert.ok(res.structuredContent, `${t.name} returned structuredContent`);
  }
  await client.close();
});
