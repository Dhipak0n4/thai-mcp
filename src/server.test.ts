import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { readFileSync } from "node:fs";
import { createServer, selectConnectors, VERSION } from "./server.js";

test("VERSION is 0.2.0 and matches package.json, package-lock.json and server.json", () => {
  const read = (f: string) => JSON.parse(readFileSync(new URL(`../${f}`, import.meta.url), "utf8"));
  const pkg = read("package.json");
  const lock = read("package-lock.json");
  const srv = read("server.json");
  assert.equal(VERSION, "0.2.0");
  assert.equal(pkg.version, VERSION);
  assert.equal(lock.version, VERSION);
  assert.equal(lock.packages[""].version, VERSION);
  assert.equal(srv.version, VERSION);
  for (const p of srv.packages) assert.equal(p.version, VERSION);
});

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
    [
      "th_baht_text", "th_date_convert", "th_is_holiday", "th_list_districts", "th_list_holidays", "th_lookup_postcode",
      "th_next_business_day", "th_parse_address", "th_promptpay_payload", "th_validate_id", "th_vat", "th_withholding_tax",
    ],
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

test("allowlist thai-address exposes exactly its three tools", async () => {
  const client = await connect("thai-address");
  const { tools } = await client.listTools();
  assert.deepEqual(tools.map((t) => t.name).sort(), ["th_list_districts", "th_lookup_postcode", "th_parse_address"]);
});

test("th_parse_address rejects oversized input and parses a real address", async () => {
  const client = await connect("thai-address");
  const bad = await client.callTool({ name: "th_parse_address", arguments: { address: "x".repeat(501) } });
  assert.equal(bad.isError, true);
  const ok = await client.callTool({
    name: "th_parse_address",
    arguments: { address: "99/1 หมู่ 2 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กรุงเทพมหานคร 10110" },
  });
  assert.notEqual(ok.isError, true);
  const sc = ok.structuredContent as { province: { name_en: string } | null; untrusted_fields: string[] };
  assert.equal(sc.province?.name_en, "Bangkok");
  assert.ok(sc.untrusted_fields.includes("road"));
});

test("th_lookup_postcode errors never echo input; valid code works", async () => {
  const client = await connect("thai-address");
  const bad = await client.callTool({ name: "th_lookup_postcode", arguments: { postcode: "ZZMARKER99" } });
  assert.equal(bad.isError, true);
  assert.ok(!JSON.stringify(bad).includes("ZZMARKER99"));
  const ok = await client.callTool({ name: "th_lookup_postcode", arguments: { postcode: "10110" } });
  assert.notEqual(ok.isError, true);
  assert.ok(((ok.structuredContent as { areas: unknown[] }).areas).length >= 1);
});

test("th_list_districts lists districts, subdistricts, and rejects bad args", async () => {
  const client = await connect("thai-address");
  const p = await client.callTool({ name: "th_list_districts", arguments: { province: "Bangkok" } });
  assert.notEqual(p.isError, true);
  assert.ok(((p.structuredContent as { districts: unknown[] }).districts).length > 40);
  const d = await client.callTool({ name: "th_list_districts", arguments: { province: "Bangkok", district: "คลองเตย" } });
  assert.notEqual(d.isError, true);
  assert.ok(((d.structuredContent as { subdistricts: unknown[] }).subdistricts).length >= 1);
  const none = await client.callTool({ name: "th_list_districts", arguments: {} });
  assert.equal(none.isError, true);
  const big = await client.callTool({ name: "th_list_districts", arguments: { province: "x".repeat(65) } });
  assert.equal(big.isError, true);
});

test("allowlist thai-holidays exposes exactly its three tools", async () => {
  const client = await connect("thai-holidays");
  const { tools } = await client.listTools();
  assert.deepEqual(tools.map((t) => t.name).sort(), ["th_is_holiday", "th_list_holidays", "th_next_business_day"]);
  for (const t of tools) {
    assert.equal(t.annotations?.readOnlyHint, true, t.name);
    assert.equal(t.annotations?.openWorldHint, false, t.name);
    assert.ok(t.description?.includes("2026-12-09"), t.name);
  }
});

test("th_is_holiday errors never echo input and reject oversized dates", async () => {
  const client = await connect("thai-holidays");
  const bad = await client.callTool({ name: "th_is_holiday", arguments: { date: "ZZMARKER99" } });
  assert.equal(bad.isError, true);
  assert.ok(!JSON.stringify(bad).includes("ZZMARKER99"));
  const big = await client.callTool({ name: "th_is_holiday", arguments: { date: "x".repeat(11) } });
  assert.equal(big.isError, true);
});

test("thai-holidays tools answer from bundled data", async () => {
  const client = await connect("thai-holidays");
  const h = await client.callTool({ name: "th_is_holiday", arguments: { date: "2027-01-01", calendar: "bank" } });
  assert.notEqual(h.isError, true);
  assert.equal((h.structuredContent as { is_holiday: boolean }).is_holiday, true);
  const l = await client.callTool({ name: "th_list_holidays", arguments: { year: 2570, era: "be", calendar: "bank" } });
  assert.notEqual(l.isError, true);
  assert.equal((l.structuredContent as { year_ce: number }).year_ce, 2027);
  const n = await client.callTool({ name: "th_next_business_day", arguments: { date: "2026-12-31", calendar: "bank" } });
  assert.notEqual(n.isError, true);
  assert.equal((n.structuredContent as { date: string }).date, "2027-01-04");
  const bigN = await client.callTool({ name: "th_next_business_day", arguments: { date: "2027-01-04", n: 61, calendar: "bank" } });
  assert.equal(bigN.isError, true);
  const nc = await client.callTool({ name: "th_is_holiday", arguments: { date: "2028-01-03" } });
  assert.equal(nc.isError, true);
  assert.ok(JSON.stringify(nc).includes("YEAR_NOT_COVERED"));
});

test("allowlist thai-tax exposes th_vat", async () => {
  const client = await connect("thai-tax");
  const { tools } = await client.listTools();
  assert.ok(tools.map((t) => t.name).includes("th_vat"));
  await client.close();
});
