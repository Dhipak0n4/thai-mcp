/** Annotations shared by every tool: read-only, offline, no side effects. */
export const LOCAL_ONLY = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
} as const;
