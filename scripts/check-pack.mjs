// Verifies the npm package contents via `npm pack --dry-run --json`.
import { spawnSync } from "node:child_process";

const r = spawnSync("npm pack --dry-run --json", { shell: true, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
if (r.status !== 0) {
  console.error(`check-pack: npm pack failed\n${r.stderr}`);
  process.exit(1);
}
let info;
try {
  info = JSON.parse(r.stdout)[0];
} catch {
  console.error("check-pack: could not parse npm pack JSON output");
  process.exit(1);
}
const paths = info.files.map((f) => f.path.split("\\").join("/"));
const FORBIDDEN = [/\.test\.js$/, /(^|\/)data-raw\//, /(^|\/)\.env/, /^scripts\//, /^src\//, /^docs\/superpowers\//];
const REQUIRED = ["dist/connectors/thai-address/data/address.json.gz", "NOTICE", "dist/index.js"];

const problems = [];
for (const p of paths) for (const re of FORBIDDEN) if (re.test(p)) problems.push(`forbidden file in package: ${p}`);
for (const req of REQUIRED) if (!paths.includes(req)) problems.push(`missing required file: ${req}`);
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`check-pack ok: ${paths.length} files, packed ${info.size} bytes, unpacked ${info.unpackedSize} bytes`);
