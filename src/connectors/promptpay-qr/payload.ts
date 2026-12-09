import { ThaiMcpError } from "../../core/errors.js";
import { digitsOnly } from "../../core/mask.js";
import { checkThaiId } from "../thai-id-utils/thaiId.js";

/** PromptPay application ID inside EMVCo merchant account information (tag 29). */
const PROMPTPAY_AID = "A000000677010111";

export type PromptPayTarget = "mobile" | "national_id" | "tax_id" | "ewallet";

/** CRC-16/CCITT-FALSE (poly 0x1021, init 0xFFFF), as EMVCo QR requires. */
export function crc16(data: string): string {
  let crc = 0xffff;
  const bytes = Buffer.from(data, "utf8");
  for (const b of bytes) {
    crc ^= b << 8;
    for (let i = 0; i < 8; i++) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

function tlv(tag: string, value: string): string {
  if (value.length > 99) throw new Error("TLV value too long");
  return tag + String(value.length).padStart(2, "0") + value;
}

function resolveTarget(raw: string): { tag: string; value: string; type: PromptPayTarget } {
  const d = digitsOnly(raw);
  if (d.length === 10 && d.startsWith("0")) {
    return { tag: "01", value: ("0066" + d.slice(1)).padStart(13, "0"), type: "mobile" };
  }
  if (d.length === 11 && d.startsWith("66")) {
    return { tag: "01", value: ("00" + d).padStart(13, "0"), type: "mobile" };
  }
  if (d.length === 13) {
    const id = checkThaiId(d);
    if (!id.valid) {
      throw new ThaiMcpError("INVALID_TARGET", "เลขประจำตัว 13 หลักไม่ถูกต้อง", "13-digit ID fails its check digit");
    }
    return { tag: "02", value: d, type: id.kind === "juristic" ? "tax_id" : "national_id" };
  }
  if (d.length === 15) return { tag: "03", value: d, type: "ewallet" };
  throw new ThaiMcpError(
    "INVALID_TARGET",
    "ต้องเป็นเบอร์มือถือ 10 หลัก, เลขประจำตัว 13 หลัก หรือ e-Wallet ID 15 หลัก",
    "Target must be a 10-digit mobile, a 13-digit ID, or a 15-digit e-wallet ID",
  );
}

/** Max amount accepted by this tool. Larger payments should not be created by an agent. */
export const MAX_AMOUNT = 1_000_000;

export interface PromptPayPayload {
  payload: string;
  target_type: PromptPayTarget;
  amount: string | null;
  reusable: boolean;
}

/**
 * Build a Thai QR (PromptPay) payload string. Render it as a QR code with any QR library.
 * This only creates a request for money; it cannot move funds.
 */
export function promptPayPayload(target: string, amount?: string): PromptPayPayload {
  const t = resolveTarget(target);

  let amountStr: string | null = null;
  if (amount !== undefined) {
    const s = amount.trim().replace(/,/g, "");
    if (!/^\d{1,7}(\.\d{1,2})?$/.test(s) || Number(s) <= 0 || Number(s) > MAX_AMOUNT) {
      throw new ThaiMcpError(
        "INVALID_AMOUNT",
        `จำนวนเงินต้องมากกว่า 0 และไม่เกิน ${MAX_AMOUNT.toLocaleString("en-US")} บาท ทศนิยมไม่เกิน 2 ตำแหน่ง`,
        `Amount must be > 0 and <= ${MAX_AMOUNT} THB with up to 2 decimals`,
      );
    }
    const [i = "0", f = ""] = s.split(".");
    amountStr = `${Number(i)}.${f.padEnd(2, "0")}`;
  }

  let body =
    tlv("00", "01") +
    tlv("01", amountStr ? "12" : "11") +
    tlv("29", tlv("00", PROMPTPAY_AID) + tlv(t.tag, t.value)) +
    tlv("58", "TH") +
    tlv("53", "764") +
    (amountStr ? tlv("54", amountStr) : "");
  body += "6304";
  return {
    payload: body + crc16(body),
    target_type: t.type,
    amount: amountStr,
    reusable: amountStr === null,
  };
}
