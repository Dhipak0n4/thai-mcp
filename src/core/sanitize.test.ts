import assert from "node:assert/strict";
import { test } from "node:test";
import { cleanUntrusted } from "./sanitize.js";

test("cleanUntrusted removes bidi controls and keeps Thai marks", () => {
  assert.equal(cleanUntrusted("ถ.สุข‮ุมวิท"), "ถ.สุขุมวิท");
});

test("cleanUntrusted removes zero-width characters", () => {
  assert.equal(cleanUntrusted("สุข‍ุมวิท"), "สุขุมวิท");
});

test("cleanUntrusted removes C0 and C1 controls", () => {
  assert.equal(cleanUntrusted("a\u0000b\u009Fc"), "abc");
});

test("cleanUntrusted collapses whitespace and trims", () => {
  assert.equal(cleanUntrusted("  a \t b  "), "a b");
});

test("cleanUntrusted maps empty results and null to null", () => {
  assert.equal(cleanUntrusted("​"), null);
  assert.equal(cleanUntrusted(null), null);
});
