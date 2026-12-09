# Security

## Reporting a vulnerability

Do not open a public issue. Use GitHub "Report a vulnerability" (private advisory) on this repository.
We aim to reply within 72 hours and to ship a fix for high-severity issues within 14 days.

## Security design (v0.1)

| Rule | How it is enforced |
| --- | --- |
| No network access | v0.1 connectors run fully offline. Tests assert every tool has `openWorldHint: false`. |
| No money movement | `th_promptpay_payload` only builds a payment *request*. Amount capped at 1,000,000 THB. |
| No personal data in output or errors | IDs are returned masked (`*********7030`). Error messages never echo input. Tested. |
| Bounded input | Every string input has a max length in its schema; oversized input is rejected before handling. |
| Strict validation | 13-digit IDs must pass the mod-11 check digit, including PromptPay targets, so a typo cannot route money to a different person. |
| Least privilege | `THAI_MCP_CONNECTORS=promptpay-qr` enables only the listed connectors; unknown names stop the server. |
| No stdout logging | stdout is the MCP channel; diagnostics go to stderr and never include tool input. |
| Supply chain | 2 runtime dependencies, versions pinned, lockfile committed, `npm audit` in CI, Dependabot weekly, npm provenance on publish. |

## Rules for future connectors (checked in review)

1. Official APIs only, never scraping. Record the terms of use in `docs/TOS-CHECK.md` before writing code.
2. Credentials come from environment variables or the cloud vault, never from tool arguments, and are never logged.
3. Every tool that changes something (sends, pays, edits) sets `destructiveHint: true`, supports dry-run, and in the cloud gateway requires human confirmation and a spending limit.
4. Text from outside (customer chat, product names) is returned as data and labelled untrusted, so an agent does not treat it as instructions.
5. HTTP calls: HTTPS only, timeout ≤ 15 s, response size cap, no redirects to other hosts.
