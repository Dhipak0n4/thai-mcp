import assert from "node:assert/strict";
import { test } from "node:test";
import { ThaiMcpError } from "../core/errors.js";
import { mask } from "../core/mask.js";
import { crc16, promptPayPayload } from "./promptpay-qr/payload.js";
import { bahtText } from "./thai-id-utils/bahtText.js";
import { convertThaiDate } from "./thai-id-utils/thaiDate.js";
import { checkThaiId } from "./thai-id-utils/thaiId.js";

/** Build a valid ID from 12 digits by computing the check digit independently. */
function withCheck(d12: string): string {
  const sum = [...d12].reduce((s, c, i) => s + Number(c) * (13 - i), 0);
  return d12 + String((11 - (sum % 11)) % 10);
}

test("thai id: valid citizen and juristic, any formatting", () => {
  const citizen = withCheck("110170020703");
  assert.deepEqual(checkThaiId(citizen), { valid: true, kind: "citizen", reason: "ok" });
  const dashed = `${citizen[0]}-${citizen.slice(1, 5)}-${citizen.slice(5, 10)}-${citizen.slice(10, 12)}-${citizen[12]}`;
  assert.equal(checkThaiId(dashed).valid, true);
  const juristic = withCheck("010555512345");
  assert.deepEqual(checkThaiId(juristic), { valid: true, kind: "juristic", reason: "ok" });
});

test("thai id: every single-digit change of the check digit is rejected", () => {
  const id = withCheck("310060012345");
  for (let k = 0; k <= 9; k++) {
    const bad = id.slice(0, 12) + k;
    if (bad === id) continue;
    assert.equal(checkThaiId(bad).reason, "checksum");
  }
});

test("thai id: length and leading digit", () => {
  assert.equal(checkThaiId("123").reason, "length");
  assert.equal(checkThaiId("").reason, "length");
  assert.equal(checkThaiId(withCheck("910000000000")).reason, "leading_digit");
});

test("mask hides all but last 4", () => {
  assert.equal(mask("1101700207030"), "*********7030");
  assert.equal(mask("12"), "**");
});

test("baht text: common cases", () => {
  const cases: [string, string][] = [
    ["0", "ศูนย์บาทถ้วน"],
    ["1", "หนึ่งบาทถ้วน"],
    ["10", "สิบบาทถ้วน"],
    ["11", "สิบเอ็ดบาทถ้วน"],
    ["20", "ยี่สิบบาทถ้วน"],
    ["21", "ยี่สิบเอ็ดบาทถ้วน"],
    ["101", "หนึ่งร้อยเอ็ดบาทถ้วน"],
    ["1234.56", "หนึ่งพันสองร้อยสามสิบสี่บาทห้าสิบหกสตางค์"],
    ["1,000,000", "หนึ่งล้านบาทถ้วน"],
    ["1000001", "หนึ่งล้านเอ็ดบาทถ้วน"],
    ["11000000", "สิบเอ็ดล้านบาทถ้วน"],
    ["21000021", "ยี่สิบเอ็ดล้านยี่สิบเอ็ดบาทถ้วน"],
    ["0.5", "ห้าสิบสตางค์"],
    ["0.01", "หนึ่งสตางค์"],
    ["0.21", "ยี่สิบเอ็ดสตางค์"],
    ["100.25", "หนึ่งร้อยบาทยี่สิบห้าสตางค์"],
    ["-5", "ลบห้าบาทถ้วน"],
    ["-0", "ศูนย์บาทถ้วน"],
    ["1000000000000", "หนึ่งล้านล้านบาทถ้วน"],
  ];
  for (const [input, want] of cases) assert.equal(bahtText(input), want, input);
});

test("baht text: rejects bad input without echoing it", () => {
  for (const bad of ["abc", "1.234", "1e5", "", "1234567890123456", "NaN", "--1"]) {
    assert.throws(() => bahtText(bad), (e: unknown) => e instanceof ThaiMcpError && !e.message.includes(bad || "§"));
  }
});

test("thai date: CE <-> BE", () => {
  const a = convertThaiDate("2026-12-09", "ce");
  assert.equal(a.year_be, 2569);
  assert.equal(a.long_th, "9 ธันวาคม 2569");
  assert.equal(a.short_th, "9 ธ.ค. 69");
  assert.equal(a.weekday_th, "พุธ");
  const b = convertThaiDate("2569-12-09", "be");
  assert.equal(b.iso_ce, "2026-12-09");
  assert.equal(convertThaiDate("2024-02-29", "ce").long_th, "29 กุมภาพันธ์ 2567");
});

test("thai date: invalid dates", () => {
  for (const bad of ["2025-02-29", "2026-13-01", "2026-00-10", "26-12-09", "2026-12-9"]) {
    assert.throws(() => convertThaiDate(bad, "ce"), ThaiMcpError, bad);
  }
});

test("crc16 matches CCITT-FALSE check value", () => {
  assert.equal(crc16("123456789"), "29B1");
});

// Reference vectors from dtinth/promptpay-qr (index.test.js), the most widely used implementation.
const REFERENCE: [string, string | undefined, string][] = [
  ["0801234567", undefined, "00020101021129370016A000000677010111011300668012345675802TH530376463046197"],
  ["080-123-4567", undefined, "00020101021129370016A000000677010111011300668012345675802TH530376463046197"],
  ["+66-89-123-4567", undefined, "00020101021129370016A000000677010111011300668912345675802TH5303764630429C1"],
  ["012345678901234", undefined, "00020101021129390016A00000067701011103150123456789012345802TH530376463049781"],
  ["000-000-0000", "4.22", "00020101021229370016A000000677010111011300660000000005802TH530376454044.226304E469"],
];
// These two use IDs with an invalid check digit, which this server rejects on purpose; only the CRC is compared.
const REFERENCE_CRC_ONLY = [
  "00020101021129370016A000000677010111021311111111111115802TH530376463047B5A",
  "00020101021129370016A000000677010111021301234567890125802TH530376463040CBD",
];

test("promptpay: matches reference implementation byte for byte", () => {
  for (const [target, amount, want] of REFERENCE) {
    assert.equal(promptPayPayload(target, amount).payload, want, target);
  }
  for (const v of [...REFERENCE_CRC_ONLY, ...REFERENCE.map((r) => r[2])]) {
    assert.equal(crc16(v.slice(0, -4)), v.slice(-4));
  }
});

test("promptpay: mobile with amount, structure and CRC", () => {
  const r = promptPayPayload("081-234-5678", "150");
  assert.equal(r.target_type, "mobile");
  assert.equal(r.amount, "150.00");
  assert.equal(r.reusable, false);
  assert.ok(r.payload.startsWith("000201010212"));
  assert.ok(r.payload.includes("29370016A000000677010111011300668123456785802TH5303764"));
  assert.ok(r.payload.includes("5406150.00"));
  const body = r.payload.slice(0, -4);
  assert.ok(body.endsWith("6304"));
  assert.equal(r.payload.slice(-4), crc16(body));
});

test("promptpay: reusable code without amount uses static method 11", () => {
  const r = promptPayPayload("0812345678");
  assert.ok(r.payload.startsWith("000201010211"));
  assert.ok(!r.payload.includes("54"+"06"));
  assert.equal(r.reusable, true);
});

test("promptpay: national id, tax id, e-wallet", () => {
  assert.equal(promptPayPayload(withCheck("110170020703")).target_type, "national_id");
  assert.equal(promptPayPayload(withCheck("010555512345")).target_type, "tax_id");
  assert.equal(promptPayPayload("123456789012345").target_type, "ewallet");
});

test("promptpay: rejects bad targets and amounts", () => {
  const badId = withCheck("110170020703").slice(0, 12) + "9";
  const target = checkThaiId(badId).valid ? withCheck("110170020703").slice(0, 12) + "8" : badId;
  assert.throws(() => promptPayPayload(target), ThaiMcpError);
  assert.throws(() => promptPayPayload("12345"), ThaiMcpError);
  for (const amt of ["0", "-1", "1000000.01", "abc", "1.234", "99999999"]) {
    assert.throws(() => promptPayPayload("0812345678", amt), ThaiMcpError, amt);
  }
  assert.equal(promptPayPayload("0812345678", "1000000").amount, "1000000.00");
});
