/**
 * Errors shown to the agent. Messages never echo user input back,
 * so personal data (ID numbers, phone numbers) cannot leak into logs or transcripts.
 */
export class ThaiMcpError extends Error {
  constructor(
    readonly code: string,
    readonly th: string,
    readonly en: string,
  ) {
    super(`${code}: ${en}`);
    this.name = "ThaiMcpError";
  }
}

export function toolError(err: unknown) {
  const e =
    err instanceof ThaiMcpError
      ? err
      : new ThaiMcpError("INTERNAL", "เกิดข้อผิดพลาดภายใน", "Internal error");
  return {
    isError: true as const,
    content: [{ type: "text" as const, text: `${e.code}: ${e.en} / ${e.th}` }],
  };
}

export function toolResult<T extends Record<string, unknown>>(data: T) {
  return {
    content: [{ type: "text" as const, text: JSON.stringify(data) }],
    structuredContent: data,
  };
}
