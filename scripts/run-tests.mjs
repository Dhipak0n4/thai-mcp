// Runs every dist/**/*.test.js with node --test.
// Node 20 does not expand glob patterns given to --test (that arrived in Node 21), so list the files here.
import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { join } from "node:path";

function find(dir) {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...find(p));
    else if (e.name.endsWith(".test.js")) out.push(p);
  }
  return out;
}

const files = find("dist").sort();
if (files.length === 0) {
  console.error("run-tests: no dist/**/*.test.js files found; run the build first");
  process.exit(1);
}
const res = spawnSync(process.execPath, ["--test", ...files], { stdio: "inherit" });
process.exit(res.status ?? 1);
