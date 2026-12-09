// Builds src/connectors/thai-address/data/address.json.gz from GeoThai/data tree.json.
// Input: data-raw/tree.json (gitignored; downloaded once from SOURCE_URL).
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const TAG = "v2026.12.7";
const SHA256 = "36dfbdf5b5ee14dc5cfdee3e9c261ca6551605f6a3e71ce475e9be560ae077c7";
const SOURCE_URL = `https://raw.githubusercontent.com/GeoThai/data/${TAG}/json/tree.json`;
// Fixed (derived from the tag) so the output is byte-for-byte reproducible.
const BUILT = "2026-12-07";
const MAX_BYTES = 2 * 1024 * 1024;

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const input = join(root, "data-raw", "tree.json");
const output = join(root, "src", "connectors", "thai-address", "data", "address.json.gz");

const raw = readFileSync(input);
const actual = createHash("sha256").update(raw).digest("hex");
if (actual !== SHA256) {
  console.error(`sha256 mismatch for ${input}\n  expected ${SHA256}\n  actual   ${actual}`);
  process.exit(1);
}

const byCode = (a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);
const tree = JSON.parse(raw.toString("utf8"));
const p = [];
const d = [];
const s = [];
let noPostcode = 0;

for (const prov of tree) {
  p.push([prov.code, prov.name_th, prov.name_en]);
  for (const dist of prov.districts) {
    d.push([dist.code, dist.name_th, dist.name_en]);
    for (const sub of dist.subdistricts) {
      const postcodes = [...new Set(sub.postal_codes ?? [])].sort();
      if (postcodes.length === 0) noPostcode++;
      s.push([sub.code, sub.name_th, sub.name_en, postcodes]);
    }
  }
}
p.sort(byCode);
d.sort(byCode);
s.sort(byCode);

const data = {
  meta: { source: SOURCE_URL, version: TAG, license: "CC-BY-4.0", built: BUILT, no_postcode_count: noPostcode },
  p,
  d,
  s,
};
const gz = gzipSync(Buffer.from(JSON.stringify(data), "utf8"), { level: 9 });

mkdirSync(dirname(output), { recursive: true });
writeFileSync(output, gz);
console.log(`provinces=${p.length} districts=${d.length} subdistricts=${s.length} no-postcode=${noPostcode}`);
console.log(`wrote ${output} (${gz.length} bytes)`);
if (gz.length >= MAX_BYTES) {
  console.error(`gz size ${gz.length} >= ${MAX_BYTES}`);
  process.exit(1);
}
