import { ThaiMcpError } from "../../core/errors.js";

const DIGIT = ["ศูนย์", "หนึ่ง", "สอง", "สาม", "สี่", "ห้า", "หก", "เจ็ด", "แปด", "เก้า"];
const PLACE = ["", "สิบ", "ร้อย", "พัน", "หมื่น", "แสน"];

/** Read a string of up to 6 digits (no leading-zero meaning). `edAllowed`: a final 1 may read เอ็ด. */
function readGroup(group: string, edAllowed: boolean): string {
  const n = group.replace(/^0+/, "");
  let out = "";
  for (let i = 0; i < n.length; i++) {
    const digit = n.charCodeAt(i) - 48;
    const place = n.length - 1 - i;
    if (digit === 0) continue;
    if (place === 1) {
      out += digit === 1 ? "สิบ" : digit === 2 ? "ยี่สิบ" : DIGIT[digit] + "สิบ";
    } else if (place === 0) {
      out += digit === 1 && (n.length > 1 || edAllowed) ? "เอ็ด" : DIGIT[digit];
    } else {
      out += DIGIT[digit]! + PLACE[place]!;
    }
  }
  return out;
}

/** Read a non-negative integer string of any length (groups of 6 joined with ล้าน). */
function readInteger(int: string): string {
  const n = int.replace(/^0+/, "");
  if (n === "") return DIGIT[0]!;
  const groups: string[] = [];
  for (let end = n.length; end > 0; end -= 6) groups.unshift(n.slice(Math.max(0, end - 6), end));
  let out = "";
  groups.forEach((g, idx) => {
    const hasHigher = /[1-9]/.test(groups.slice(0, idx).join(""));
    const text = readGroup(g, hasHigher);
    out += text;
    if (idx < groups.length - 1) out += "ล้าน";
  });
  return out;
}

const AMOUNT = /^-?\d{1,15}(\.\d{1,2})?$/;

/**
 * Convert an amount to Thai baht text, e.g. "1234.56" ->
 * "หนึ่งพันสองร้อยสามสิบสี่บาทห้าสิบหกสตางค์".
 * Takes a string so no float rounding can change the amount.
 */
export function bahtText(amount: string): string {
  const s = amount.trim().replace(/,/g, "");
  if (!AMOUNT.test(s)) {
    throw new ThaiMcpError(
      "INVALID_AMOUNT",
      "จำนวนเงินต้องเป็นตัวเลขไม่เกิน 15 หลัก ทศนิยมไม่เกิน 2 ตำแหน่ง",
      "Amount must be a number with up to 15 integer digits and 2 decimals",
    );
  }
  const negative = s.startsWith("-");
  const [intPart = "0", fracRaw = ""] = s.replace("-", "").split(".");
  const satang = Number(fracRaw.padEnd(2, "0"));
  const baht = intPart.replace(/^0+/, "");

  let out = "";
  if (baht !== "") out += readInteger(baht) + "บาท";
  if (satang > 0) {
    out += readGroup(String(satang), false) + "สตางค์";
  } else {
    out = (baht === "" ? DIGIT[0] + "บาท" : out) + "ถ้วน";
  }
  const isZero = baht === "" && satang === 0;
  return negative && !isZero ? "ลบ" + out : out;
}
