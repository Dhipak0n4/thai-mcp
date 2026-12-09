# thai-mcp

MCP server that lets AI agents (Claude, ChatGPT, Cursor, your own) use Thai systems safely.
[ภาษาไทย](README.th.md)

## Tools (v0.1, all offline)

| Tool | What it does |
| --- | --- |
| `th_validate_id` | Checks the check digit of a 13-digit citizen ID or juristic/tax ID. Returns the ID masked. |
| `th_baht_text` | `"1234.56"` → `หนึ่งพันสองร้อยสามสิบสี่บาทห้าสิบหกสตางค์` |
| `th_date_convert` | CE ↔ Buddhist era, Thai long/short format, weekday |
| `th_promptpay_payload` | Thai QR (PromptPay) payload for mobile / ID / e-wallet, optional amount (max 1,000,000 THB) |

## Install

Requires Node.js 20+.

```json
{
  "mcpServers": {
    "thai": {
      "command": "npx",
      "args": ["-y", "thai-mcp"],
      "env": { "THAI_MCP_CONNECTORS": "thai-id-utils,promptpay-qr" }
    }
  }
}
```

Put this in Claude Desktop's `claude_desktop_config.json` or Cursor's `mcp.json`.
`THAI_MCP_CONNECTORS` is optional; leave it out to enable everything.

## Develop

```bash
npm ci
npm test        # build + 19 tests, including byte-for-byte PromptPay reference vectors
npm run audit   # runtime dependency audit
```

## Security

See [SECURITY.md](SECURITY.md). Report vulnerabilities privately, not in issues.

## Roadmap

Next: Thai address parser, Thai/financial holidays (BOT API), BOT exchange rates, Thailand Post tracking.
See `docs/TOS-CHECK.md` for the API terms checked so far.

MIT License.
