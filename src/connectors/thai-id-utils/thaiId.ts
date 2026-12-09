import { digitsOnly } from "../../core/mask.js";

export type ThaiIdKind = "citizen" | "juristic";

export interface ThaiIdCheck {
  valid: boolean;
  kind: ThaiIdKind | null;
  reason: "ok" | "length" | "checksum" | "leading_digit";
}

/**
 * Validate a 13-digit Thai ID (citizen ID or juristic/tax ID).
 * Both use the same mod-11 check digit:
 *   sum = Σ d[i] * (13 - i) for i = 0..11
 *   check = (11 - sum % 11) % 10
 * A juristic person ID starts with 0; a citizen ID starts with 1-8.
 */
export function checkThaiId(input: string): ThaiIdCheck {
  const d = digitsOnly(input);
  if (d.length !== 13) return { valid: false, kind: null, reason: "length" };

  const first = d.charCodeAt(0) - 48;
  const kind: ThaiIdKind | null = first === 0 ? "juristic" : first <= 8 ? "citizen" : null;
  if (kind === null) return { valid: false, kind: null, reason: "leading_digit" };

  let sum = 0;
  for (let i = 0; i < 12; i++) sum += (d.charCodeAt(i) - 48) * (13 - i);
  const check = (11 - (sum % 11)) % 10;
  const ok = check === d.charCodeAt(12) - 48;
  return { valid: ok, kind, reason: ok ? "ok" : "checksum" };
}
