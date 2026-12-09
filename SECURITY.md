# Security

## Reporting a vulnerability

Do not open a public issue. Use GitHub "Report a vulnerability" (private advisory) on this repository.
We aim to reply within 72 hours and to ship a fix for high-severity issues within 14 days.

## Security design (v0.3)

| Rule | How it is enforced |
| --- | --- |
| No network access | All connectors run fully offline. Tests assert every tool has `openWorldHint: false`. |
| No money movement | `th_promptpay_payload` only builds a payment *request*. Amount capped at 1,000,000 THB. |
| No personal data in output or errors | IDs are returned masked (`*********7030`). Error messages never echo input. Tested. |
| Bounded input | Every string input has a max length in its schema; oversized input is rejected before handling. |
| Strict validation | 13-digit IDs must pass the mod-11 check digit, including PromptPay targets, so a typo cannot route money to a different person. |
| Least privilege | `THAI_MCP_CONNECTORS=promptpay-qr` enables only the listed connectors; unknown names stop the server. |
| No stdout logging | stdout is the MCP channel; diagnostics go to stderr and never include tool input. |
| Untrusted text cleaned | Free-text address fields copied from customer input have control, bidi-override and zero-width characters removed, are length-capped, and are listed in `untrusted_fields`. |
| Output matches its schema | A test calls every tool and checks the result against its declared `outputSchema`. |
| Tax answers never guess | `th_vat` / `th_withholding_tax` compute in integer satang and return `RATE_NOT_COVERED` outside the officially sourced data. |
| Supply chain | 2 runtime dependencies, versions pinned, lockfile committed, `npm audit` in CI, Dependabot weekly. |
| Pinned CI | Every GitHub Action is pinned to a full commit SHA; CI runs on Linux and Windows with Node 20, 22 and 24. |
| Code scanning | CodeQL on every push and pull request and weekly; OpenSSF Scorecard weekly. |
| Trusted publishing | npm releases are published from GitHub Actions with OIDC (no npm token stored anywhere) and carry provenance, so anyone can check which commit and workflow built a version. |

## Threat model

thai-mcp runs on the user's machine, reads only bundled data and cannot reach the network, move money or change
anything. The realistic risks are three:

| Risk | Answer |
| --- | --- |
| A tampered package on npm | OIDC trusted publishing with provenance (no long-lived token to steal), SHA-pinned actions, lockfile, `npm audit`. Check a version with `npm audit signatures`. |
| Instructions hidden in returned text (prompt injection) | Only address free-text fields echo user text; they are cleaned of invisible and reordering characters, capped, and labelled untrusted in the output and the tool description. |
| Hostile input crashing or confusing the server | Every input has a schema and a length limit; 100,000-input fuzz tests per function; only typed errors that never echo input. |

## Why the code is open

Open code lets anyone check it; closed or obfuscated code only hides bugs from defenders, which is why core
security software such as Linux and OpenSSL is open. Knowing how the code works, or that an AI assistant helped
write it, gives an attacker no key or secret: there are no secrets in the code, and the server has no network
access and no way to move money or change anything. What protects users is the list above, not secrecy.

## Rules for future connectors (checked in review)

1. Official APIs only, never scraping. Record the terms of use in `docs/TOS-CHECK.md` before writing code.
2. Credentials come from environment variables or the cloud vault, never from tool arguments, and are never logged.
3. Every tool that changes something (sends, pays, edits) sets `destructiveHint: true`, supports dry-run, and in the cloud gateway requires human confirmation and a spending limit.
4. Text from outside (customer chat, product names) is returned as data and labelled untrusted, so an agent does not treat it as instructions.
5. HTTP calls: HTTPS only, timeout ≤ 15 s, response size cap, no redirects to other hosts.
