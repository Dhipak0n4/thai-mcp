// Runs the fuzz suite with a large iteration count. Sets the env var via process.env (works under cmd.exe).
import { spawnSync } from "node:child_process";

const r = spawnSync(process.execPath, ["--test", "dist/connectors/fuzz.test.js"], {
  stdio: "inherit",
  env: { ...process.env, THAI_MCP_FUZZ_N: process.env.THAI_MCP_FUZZ_N ?? "100000" },
});
process.exit(r.status ?? 1);
