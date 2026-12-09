/** Show only the last 4 characters: "1234567890123" -> "*********0123". */
export function mask(value: string, visible = 4): string {
  if (value.length <= visible) return "*".repeat(value.length);
  return "*".repeat(value.length - visible) + value.slice(-visible);
}

/** Keep digits only. Input length is capped by the caller's schema. */
export function digitsOnly(value: string): string {
  return value.replace(/\D/g, "");
}
