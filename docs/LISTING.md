# Listing text and registry steps (v0.3.0)

Prepared 2026-12-09. Nothing here has been submitted or published; the owner does the steps below.

## Short description (max 100 characters)

> Thai ID, baht text, dates, PromptPay QR, addresses, holidays, VAT and WHT. Offline, read-only.

(94 characters; this exact text is the `description` in `server.json`, whose schema limit is 100.)

## Long description

thai-mcp is a Model Context Protocol server (stdio, Node 20 or newer) that lets AI agents handle Thai-specific
data correctly instead of guessing. It has 12 tools, all read-only and fully offline: no network calls, no
accounts, no secrets. Inputs are length-limited, errors never echo what you sent, and 13-digit IDs are
checked with the mod-11 check digit and returned masked.

- Thai citizen / tax ID check-digit validation (masked output)
- Baht text (amounts in Thai words)
- Gregorian / Buddhist Era date conversion
- PromptPay QR payload builder (builds a payment request only; it never moves money)
- Thai address parser, postcode lookup and district lists (77 provinces, 928 districts, 7,436 subdistricts)
- Thai government and bank holidays, and next-business-day calculation
- Thai VAT (7 %) and withholding tax, with the Revenue Department source of every rate

Connectors can be limited with the optional `THAI_MCP_CONNECTORS` environment variable.

Data credits: address data from GeoThai/data v2026.12.7 (CC BY 4.0, https://github.com/GeoThai/data), which
builds on codes and names from the Department of Provincial Administration and on thailand-geography-json
(MIT). Holiday data is transcribed from Thai government announcements (2026: government and bank calendars;
2027: bank calendar only so far). See `NOTICE`.

## Tools (12)

| Tool | What it does |
| --- | --- |
| `th_validate_id` | Check the check digit of a 13-digit citizen or juristic/tax ID; result is masked |
| `th_baht_text` | Write an amount in Thai words, as on receipts and cheques |
| `th_date_convert` | Convert between CE and Buddhist Era dates and format in Thai |
| `th_promptpay_payload` | Build the PromptPay QR text payload (payment request only) |
| `th_parse_address` | Split a free-text Thai or English address and resolve it against the official list |
| `th_lookup_postcode` | List subdistricts, districts and provinces for a 5-digit postcode |
| `th_list_districts` | List districts of a province, or subdistricts of a district with postcodes |
| `th_is_holiday` | Weekend, holiday or business day in the government or bank calendar |
| `th_list_holidays` | List a year's holidays with sources and the count of unverified days |
| `th_next_business_day` | N-th business day after a date, listing skipped days |
| `th_vat` | Net, VAT and gross at the rate in force on a date |
| `th_withholding_tax` | Withholding tax by payment category and payee type, with the e-WHT rate |

## Install JSON

```json
{
  "mcpServers": {
    "thai": {
      "command": "npx",
      "args": ["-y", "thai-mcp"],
      "env": { "THAI_MCP_CONNECTORS": "thai-id-utils,promptpay-qr,thai-address,thai-holidays,thai-tax" }
    }
  }
}
```

`env` is optional; omit it to enable all five connectors.

## Tags

`mcp`, `model-context-protocol`, `thailand`, `thai`, `promptpay`, `baht`, `buddhist-era`, `thai-address`,
`postcode`, `holidays`, `vat`, `withholding-tax`, `offline`, `read-only`, `ai-agent`

## Files in this repository

| File | Purpose |
| --- | --- |
| `server.json` | Official MCP Registry metadata (name `io.github.Dhipak0n4/thai-mcp`, npm `thai-mcp`, stdio, version 0.3.0) |
| `package.json` `mcpName` | Ownership marker the registry checks inside the npm package; must equal `server.json` `name` |
| `smithery.yaml` | Deliberately not created, see Smithery below |
| `glama.json` | Deliberately not created, see Glama below |

None of these files is shipped in the npm tarball except `package.json`; the registry only needs `mcpName` there.

## Sources checked 2026-12-09

| URL | What it said |
| --- | --- |
| https://raw.githubusercontent.com/modelcontextprotocol/registry/main/docs/modelcontextprotocol-io/quickstart.mdx | Publishing guide. `$schema` is `https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json`. npm packages need `mcpName` in `package.json`; with GitHub login it must start with `io.github.<github-username>/` and must equal `server.json` `name`. Publish the npm package first (`npm publish --access public`), then `mcp-publisher login github`, then `mcp-publisher publish`. Example `packages[]` entry: `registryType: "npm"`, `identifier`, `version`, `transport: {type: "stdio"}`. |
| https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json | The JSON schema itself. `ServerDetail` requires `name` (pattern `^[a-zA-Z0-9.-]+/[a-zA-Z0-9._-]+$`, 3-200 chars), `description` (1-100 chars), `version` (max 255, no ranges). `Package` requires `registryType`, `identifier`, `transport`. `Repository` requires `url`, `source`. `KeyValueInput` requires `name`. |
| https://smithery.ai/future (and every https://smithery.ai/docs/... page, which now returns 404) | Smithery's MCP proxy, accounts, API keys, CLI and SDKs shut down on 2026-10-31. Smithery remains only as a public, non-proxied directory run by Arcade.dev with "a curated set of verified servers". The old docs for `smithery.yaml` and `smithery mcp publish` are no longer served. |
| https://glama.ai/mcp/faq | Glama indexes servers itself. Add a server with "Add MCP Server" (GitHub URL, display name, short description); automated license/security/health checks run. Claiming is free: sign in with GitHub; if you own the repo or the account it sits under, access is immediate; for an organisation-owned repo add `glama.json`. Servers without a recognised license cannot be deployed. |
| https://glama.ai/blog/2025-07-08-what-is-glamajson | `glama.json` format: `$schema` `https://glama.ai/mcp/schemas/server.json` plus `maintainers` (GitHub usernames), in the repo root; only for claiming. Repos under a personal account can claim by signing in with GitHub instead. |
| https://mcp.so/submit | Submit form: choose listing type "MCP Server", enter the GitHub repository URL and a name. The only option the page showed is a paid one ("Pay and submit automatically", $39 one-time as shown on 2026-12-09). Whether a free route exists was not visible. |

## Registry notes

### Official MCP Registry

`server.json` was checked against the schema above with a throwaway script (required fields, types, string
lengths, patterns, enums, URI format, `name` = `mcpName`, `identifier` = npm name). It is not a full JSON
Schema validator. `mcp-publisher publish` does its own validation and is the final check.

The GitHub login `Dhipak0n4` is kept exactly as spelled in `mcpName`. The docs do not say whether the namespace
check is case-sensitive (unverified); if `mcp-publisher publish` rejects it, check the capitalisation first.

### Smithery

No `smithery.yaml` was written. The Smithery docs pages that described it (and the `smithery mcp publish`
CLI) are gone, and Smithery announced the CLI/accounts shutdown on 2026-10-31, so there is no current format to
follow. Writing one from memory would be inventing a format. Smithery now lists servers as a curated directory;
if the owner wants a listing, contact Smithery/Arcade through the contact on https://smithery.ai/future.

### mcp.so

Submission is a web form (repository URL and name). See the fee note above.

### Glama

Glama indexes GitHub servers on its own and offers "Add MCP Server". `glama.json` is only for claiming an
organisation-owned repo; this repo is under a personal account, so claim by signing in with GitHub. No
`glama.json` was added. The FAQ says unrecognised licenses block deployment: `package.json` has
`"license": "MIT"` and the repo has a `LICENSE` file. Glama says tool definitions are rated, so keep tool
descriptions accurate.

## ขั้นตอนเผยแพร่บน npm สำหรับเจ้าของ (v0.3.0)

อ้างอิง https://docs.npmjs.com/trusted-publishers (อ่านเมื่อ 2026-12-09) ทำทีละข้อ:

1. สมัครบัญชีที่ https://www.npmjs.com/signup แล้วเปิด 2FA ในหน้า Account settings
2. ตรวจรุ่น npm ในเครื่อง: `npm --version` ต้องได้ 11.5.1 ขึ้นไป ถ้าต่ำกว่า: `npm install -g npm@11`
3. ล็อกอิน: `npm login`
4. ตั้ง trusted publisher ได้เฉพาะแพ็กเกจที่มีอยู่แล้ว จึงต้องเผยแพร่ครั้งแรกเองหนึ่งครั้ง: ในโฟลเดอร์ repo ที่อยู่บน `main`
   (เวอร์ชัน 0.3.0) รัน `npm ci` แล้ว `npm publish --access public` (จะรัน `npm test` ให้ก่อนอัตโนมัติ)
5. เปิด https://www.npmjs.com/package/thai-mcp → Settings → Trusted Publisher → เลือก GitHub Actions
6. กรอก Organization or user: `Dhipak0n4`, Repository: `thai-mcp`, Workflow filename: `ci.yml`
   (ช่อง Environment เว้นว่าง) แล้วกด Set up connection
7. ในหน้า Settings เดียวกัน ที่ Publishing access เลือก "Require two-factor authentication and disallow tokens"
   เพื่อให้เผยแพร่ได้ทางเดียวคือผ่าน GitHub Actions
8. บอก Claude ว่า "push tag" — ครั้งถัดไปที่ push tag `v*` CI จะเผยแพร่เองพร้อม provenance
   (npm แนะนำให้ CI เผยแพร่สำเร็จภายใน 2 วันหลังตั้งค่า trusted publisher ครั้งแรก)
9. Glama: เปิดหน้าเซิร์ฟเวอร์บน https://glama.ai/mcp/servers แล้วกด refresh/re-scan ให้เห็นเครื่องมือครบ 12 ตัว

## Registry steps (nothing here has been done)

1. Do the npm steps above first. The registry requires the npm package to exist, and its `package.json` must
   contain `mcpName`.
2. `server.json` is at the released version (0.3.0).
3. Install `mcp-publisher` (pre-built binary from https://github.com/modelcontextprotocol/registry/releases, or
   `brew install mcp-publisher`).
4. From the repo root: `mcp-publisher login github` (open https://github.com/login/device, enter the code, authorize).
5. `mcp-publisher publish`.
6. Verify: `curl "https://registry.modelcontextprotocol.io/v0.1/servers?search=io.github.Dhipak0n4/thai-mcp"`.
7. Glama: https://glama.ai/mcp/servers -> "Add MCP Server" with the GitHub URL, display name and the short
   description above; then sign in with GitHub and claim it (free).
8. mcp.so: https://mcp.so/submit -> "MCP Server", repository URL, name (fee shown at time of check).
9. Smithery: nothing to do unless the owner contacts them (see above).
