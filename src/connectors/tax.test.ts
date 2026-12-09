import assert from "node:assert/strict";
import { test } from "node:test";
import { ThaiMcpError } from "../core/errors.js";
import { computeVat } from "./thai-tax/vat.js";
import { computeWht, WHT_NOTE } from "./thai-tax/wht.js";

const D = "2026-12-09";
const code = (c: string) => (e: unknown) => e instanceof ThaiMcpError && e.code === c;

test("vat: exclusive 1000.00 at 7%", () => {
  const r = computeVat("1000.00", "exclusive", D);
  assert.equal(r.net, "1000.00");
  assert.equal(r.vat, "70.00");
  assert.equal(r.gross, "1070.00");
  assert.equal(r.rate, "7");
  assert.equal(r.rounding, "half up to the satang");
  assert.equal(r.rate_valid_to, "2027-09-30");
  assert.match(r.source.url, /^https:\/\/www\.rd\.go\.th\//);
});

test("vat: inclusive amounts split into net and vat", () => {
  const a = computeVat("1070.00", "inclusive", D);
  assert.equal(a.vat, "70.00");
  assert.equal(a.net, "1000.00");
  const b = computeVat("100.00", "inclusive", D);
  assert.equal(b.vat, "6.54");
  assert.equal(b.net, "93.46");
  assert.equal(b.gross, "100.00");
});

test("vat: rounding half up and zero", () => {
  assert.equal(computeVat("0.50", "exclusive", D).vat, "0.04");
  assert.equal(computeVat("0", "exclusive", D).vat, "0.00");
});

test("vat: covered on the last valid_to day, not the day after", () => {
  assert.equal(computeVat("100", "exclusive", "2027-09-30").vat, "7.00");
  assert.throws(() => computeVat("100", "exclusive", "2027-10-01"), (e: unknown) => {
    assert.ok(code("RATE_NOT_COVERED")(e));
    assert.ok(!(e as ThaiMcpError).message.includes("2027-10-01"));
    return true;
  });
  assert.throws(() => computeVat("100", "exclusive", "2024-09-30"), code("RATE_NOT_COVERED"));
  assert.equal(computeVat("100", "exclusive", "2024-10-01").vat, "7.00");
});

test("vat: invalid date and amount", () => {
  assert.throws(() => computeVat("100", "exclusive", "2026-02-30"), code("INVALID_DATE"));
  assert.throws(() => computeVat("12.345", "exclusive", D), (e: unknown) => {
    assert.ok(code("INVALID_AMOUNT")(e));
    assert.ok(!(e as ThaiMcpError).message.includes("12.345"));
    return true;
  });
});

// Rates from คำสั่งกรมสรรพากร ท.ป.4/2528 as amended (https://www.rd.go.th/3479.html, read 2026-12-09):
// ข้อ 8 ค่าจ้างทำของ 3%, ข้อ 6 ค่าเช่า 5%, ข้อ 10 ค่าโฆษณา 2%, ข้อ 12/4 ค่าขนส่ง 1%; e-WHT 1% to 2027-12-31.
test("wht: standard rates for a juristic payee", () => {
  const r = computeWht("1000.00", "service", "juristic", D, false);
  assert.equal(r.rate, "3");
  assert.equal(r.tax, "30.00");
  assert.equal(r.net_payable, "970.00");
  assert.equal(r.note, WHT_NOTE);
  assert.match(r.source.url, /^https:\/\/www\.rd\.go\.th\//);
  assert.equal(computeWht("1000.00", "rent", "juristic", D, false).rate, "5");
  assert.equal(computeWht("1000.00", "advertising", "juristic", D, false).rate, "2");
  assert.equal(computeWht("1000.00", "transport", "juristic", D, false).rate, "1");
  assert.equal(computeWht("1000.00", "professional_fee", "individual", D, false).rate, "3");
  assert.equal(computeWht("1000.00", "prize", "individual", D, false).rate, "3");
});

test("wht: e-WHT reduced rate, and refusal where the order sets none", () => {
  const r = computeWht("1000.00", "service", "juristic", D, true);
  assert.equal(r.rate, "1");
  assert.equal(r.tax, "10.00");
  assert.equal(r.rate_valid_to, "2027-12-31");
  assert.throws(() => computeWht("1000.00", "transport", "juristic", D, true), code("RATE_NOT_COVERED"));
  assert.throws(() => computeWht("1000.00", "service", "juristic", "2028-01-01", true), code("RATE_NOT_COVERED"));
});

test("wht: rounding and dates outside the data", () => {
  assert.equal(computeWht("0.33", "service", "juristic", D, false).tax, "0.01");
  assert.throws(() => computeWht("1000", "service", "juristic", "2025-12-31", false), (e: unknown) => {
    assert.ok(code("RATE_NOT_COVERED")(e));
    assert.ok(!(e as ThaiMcpError).message.includes("2025-12-31"));
    return true;
  });
});
