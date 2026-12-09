// Real-stdio smoke test: spawns dist/index.js, lists tools and calls each once with valid arguments.
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const EXPECTED = [
  "th_validate_id", "th_baht_text", "th_date_convert", "th_promptpay_payload", "th_parse_address",
  "th_lookup_postcode", "th_list_districts", "th_is_holiday", "th_list_holidays", "th_next_business_day",
  "th_vat", "th_withholding_tax",
];
// 2027 government calendar is intentionally not covered, so 2027 dates use the bank calendar.
const CALLS = [
  ["th_validate_id", { id: "1101700207030" }],
  ["th_baht_text", { amount: "1234.56" }],
  ["th_date_convert", { date: "2026-12-09" }],
  ["th_promptpay_payload", { target: "0812345678", amount: "150.00" }],
  ["th_parse_address", { address: "99/1 หมู่ 4 ต.คลองหนึ่ง อ.คลองหลวง จ.ปทุมธานี 12120" }],
  ["th_lookup_postcode", { postcode: "10110" }],
  ["th_list_districts", { province: "กทม." }],
  ["th_is_holiday", { date: "2027-01-01", calendar: "bank" }],
  ["th_list_holidays", { year: 2027, calendar: "bank" }],
  ["th_next_business_day", { date: "2027-01-01", n: 3, calendar: "bank" }],
  ["th_vat", { amount: "1070.00", mode: "inclusive", date: "2026-12-09" }],
  ["th_withholding_tax", { amount: "1000", category: "service", payee: "juristic", date: "2026-12-09" }],
];

const transport = new StdioClientTransport({ command: process.execPath, args: ["dist/index.js"] });
const client = new Client({ name: "thai-mcp-smoke", version: "0.0.0" });
let failed = false;
try {
  await client.connect(transport);
  const version = client.getServerVersion()?.version;
  if (version !== "0.2.0") {
    console.error(`smoke: unexpected server version: ${version}`);
    failed = true;
  }
  const names = (await client.listTools()).tools.map((t) => t.name).sort();
  if (JSON.stringify(names) !== JSON.stringify([...EXPECTED].sort())) {
    console.error(`smoke: unexpected tool list: ${names.join(", ")}`);
    failed = true;
  }
  for (const [name, args] of CALLS) {
    const res = await client.callTool({ name, arguments: args });
    if (res.isError) {
      console.error(`smoke: ${name} returned isError`);
      failed = true;
    }
  }
  if (!failed) console.log(`smoke ok: ${names.length} tools listed, ${CALLS.length} calls succeeded over stdio`);
} catch (e) {
  console.error(`smoke: ${e instanceof Error ? e.message : "failed"}`);
  failed = true;
} finally {
  await client.close().catch(() => {});
}
process.exit(failed ? 1 : 0);
