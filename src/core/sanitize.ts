/**
 * Cleans text copied from untrusted input (customer chat, addresses) before it is returned to an agent.
 * Removes characters that can hide or reorder text: C0/C1 controls, Unicode bidi controls and
 * zero-width characters. Thai vowels and tone marks are untouched.
 */
const CONTROLS = /[\u0000-\u001F\u007F-\u009F]/g;
const BIDI = /[‪-‮⁦-⁩‎‏؜]/g;
const ZERO_WIDTH = /[​-‍⁠﻿]/g;

export function cleanUntrusted(s: string | null): string | null {
  if (s === null) return null;
  // Tabs and newlines become spaces first so words on either side stay apart.
  const out = s
    .replace(/[\t\n\r\v\f]/g, " ")
    .replace(CONTROLS, "")
    .replace(BIDI, "")
    .replace(ZERO_WIDTH, "")
    .replace(/\s+/g, " ")
    .trim();
  return out === "" ? null : out;
}
