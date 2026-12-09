import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

// Runs from dist/, so the repo root is one level up.
const root = (p: string) => new URL(`../${p}`, import.meta.url);
const lines = (p: string) => readFileSync(root(p), "utf8").split(/\r?\n/);
const workflows = () =>
  readdirSync(root(".github/workflows")).filter((f) => f.endsWith(".yml")).map((f) => `.github/workflows/${f}`);

test("every workflow action is pinned to a commit SHA", () => {
  for (const wf of workflows()) {
    for (const line of lines(wf)) {
      const m = /^\s*-?\s*uses:\s*(\S+)/.exec(line);
      if (m) assert.match(m[1]!, /@[0-9a-f]{40}$/, `${wf}: ${m[1]}`);
    }
  }
});

test("publish uses OIDC, not a stored token", () => {
  const ci = readFileSync(root(".github/workflows/ci.yml"), "utf8");
  assert.ok(ci.includes("id-token: write"));
  assert.ok(!ci.includes("NPM_TOKEN"));
  assert.ok(!ci.includes("NODE_AUTH_TOKEN"));
});

test("package.json points at the repo", () => {
  const pkg = JSON.parse(readFileSync(root("package.json"), "utf8"));
  assert.equal(pkg.repository?.url, "git+https://github.com/Dhipak0n4/thai-mcp.git");
  assert.equal(pkg.homepage, "https://github.com/Dhipak0n4/thai-mcp#readme");
  assert.equal(pkg.bugs?.url, "https://github.com/Dhipak0n4/thai-mcp/issues");
});

test("codeql and scorecard workflows exist", () => {
  for (const wf of [".github/workflows/codeql.yml", ".github/workflows/scorecard.yml"]) {
    assert.ok(existsSync(root(wf)), wf);
    assert.ok(lines(wf).some((l) => /^permissions:/.test(l)), `${wf} has top-level permissions`);
  }
});
