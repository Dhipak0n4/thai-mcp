import assert from "node:assert/strict";
import { test } from "node:test";
import { ThaiMcpError } from "./errors.js";
import { fromSatang, mulRateHalfUp, todayBangkok, toSatang } from "./money.js";

const MAX = 100_000_000_000n;
const invalid = (e: unknown) => e instanceof ThaiMcpError && e.code === "INVALID_AMOUNT";

test("toSatang parses decimal strings with commas", () => {
  assert.equal(toSatang("1,250.50", MAX), 125050n);
  assert.equal(toSatang(" 7 ", MAX), 700n);
  assert.equal(toSatang("0", MAX), 0n);
  assert.equal(toSatang("0.5", MAX), 50n);
});

test("toSatang rejects malformed or out-of-range amounts", () => {
  for (const bad of ["1.234", "-1", "+1", "๑๒", "abc", "", "1e3", "1.", ".5"]) {
    assert.throws(() => toSatang(bad, MAX), invalid, bad);
  }
  assert.throws(() => toSatang("1000000000.01", MAX), invalid);
});

test("toSatang errors never echo the amount", () => {
  assert.throws(() => toSatang("98765.4321", MAX), (e: unknown) => {
    assert.ok(e instanceof ThaiMcpError);
    assert.ok(!e.message.includes("98765") && !e.th.includes("98765"));
    return true;
  });
});

test("fromSatang formats with two decimals", () => {
  assert.equal(fromSatang(5n), "0.05");
  assert.equal(fromSatang(0n), "0.00");
  assert.equal(fromSatang(125050n), "1250.50");
});

test("mulRateHalfUp rounds half up", () => {
  assert.equal(mulRateHalfUp(50n, 700n, 10000n), 4n); // 3.5 → 4
  assert.equal(mulRateHalfUp(10000n, 700n, 10700n), 654n); // 654.2 → 654
  assert.equal(mulRateHalfUp(7n, 700n, 10000n), 0n); // 0.49 → 0
});

test("todayBangkok uses UTC+7", () => {
  assert.equal(todayBangkok(new Date("2026-12-09T18:30:00Z")), "2026-12-10");
  assert.equal(todayBangkok(new Date("2026-12-09T16:59:59Z")), "2026-12-09");
});

test("toSatang accepts commas only as thousands separators", () => {
  assert.equal(toSatang("1,000,000.00", MAX), 100000000n);
  assert.equal(toSatang("999,999", MAX), 99999900n);
  for (const bad of ["12,50", "1,2,3", "1,25.50", ",100", "100,", "1,0000"]) {
    assert.throws(() => toSatang(bad, MAX), invalid, bad);
  }
});
