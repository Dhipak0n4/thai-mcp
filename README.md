<div align="center">

# 🇹🇭 thai-mcp

**Thai IDs, baht text, Buddhist Era dates, PromptPay QR, addresses and holidays — for AI agents.**

An [MCP](https://modelcontextprotocol.io) server that lets Claude, ChatGPT, Cursor or your own agent
handle Thai data correctly instead of guessing.

[![CI](https://github.com/Dhipak0n4/thai-mcp/actions/workflows/ci.yml/badge.svg)](https://github.com/Dhipak0n4/thai-mcp/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/thai-mcp)](https://www.npmjs.com/package/thai-mcp)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![Node 20+](https://img.shields.io/badge/node-%3E%3D20-339933?logo=node.js&logoColor=white)
![12 tools](https://img.shields.io/badge/tools-12-8A2BE2)
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/Dhipak0n4/thai-mcp/badge)](https://scorecard.dev/viewer/?uri=github.com/Dhipak0n4/thai-mcp)
![Offline](https://img.shields.io/badge/network-offline-success)

**English** · [ภาษาไทย](README.th.md)

[Tools](#tools) · [Examples](#examples) · [Install](#install) · [Data](#data-and-attribution) · [Develop](#develop)

</div>

---

### Why

Language models are good at most things but get Thai specifics wrong: a baht amount written in words, a
Buddhist Era year off by one, a subdistrict guessed from a half-typed address, a delivery promised on a bank
holiday. thai-mcp gives the agent tools that answer these exactly.

- 🔒 **Safe by design** — read-only, fully offline: no network calls, no accounts, no secrets
- 🪪 **Private** — 13-digit IDs come back masked; errors never echo what you sent
- 🧭 **Never guesses** — ambiguous addresses return candidates; missing holiday years return an error
- 📦 **Small** — two runtime dependencies, about 140 kB packed including all address data

## Tools

| Connector | Tool | What it does |
| --- | --- | --- |
| `thai-id-utils` | `th_validate_id` | Checks the check digit of a 13-digit citizen or juristic/tax ID. Returns the ID masked. |
| `thai-id-utils` | `th_baht_text` | Writes an amount in Thai words, as on receipts and cheques |
| `thai-id-utils` | `th_date_convert` | CE ↔ Buddhist Era, Thai long/short format, weekday |
| `promptpay-qr` | `th_promptpay_payload` | PromptPay QR payload for mobile / ID / e-wallet, optional amount (max 1,000,000 THB). Payment request only. |
| `thai-address` | `th_parse_address` | Splits a free-text Thai or English address and resolves it against the official list |
| `thai-address` | `th_lookup_postcode` | Subdistricts, districts and provinces for a 5-digit postcode |
| `thai-address` | `th_list_districts` | Districts of a province, or subdistricts of a district with postcodes |
| `thai-holidays` | `th_is_holiday` | Weekend, holiday or business day in the `government` or `bank` calendar |
| `thai-holidays` | `th_list_holidays` | A year's holidays with sources and the count of unverified days |
| `thai-holidays` | `th_next_business_day` | N-th business day after a date, listing the skipped days |
| `thai-tax` | `th_vat` | Net, VAT and gross at the 7 % rate in force on a date (exclusive or inclusive amounts) |
| `thai-tax` | `th_withholding_tax` | Withholding tax a company deducts, by payment category and payee type, with the e-WHT rate |

## Examples

Real outputs from v0.3.0 (long lists shortened with `…`).

**`th_validate_id`** `{ "id": "1101700207030" }`

```json
{ "valid": true, "kind": "citizen", "reason": "ok", "id_masked": "*********7030" }
```

**`th_baht_text`** `{ "amount": "1250.50" }`

```json
{ "text": "หนึ่งพันสองร้อยห้าสิบบาทห้าสิบสตางค์" }
```

**`th_date_convert`** `{ "date": "2026-12-09" }`

```json
{ "iso_ce": "2026-12-09", "year_ce": 2026, "year_be": 2569, "weekday_th": "พุธ",
  "long_th": "9 ธันวาคม 2569", "short_th": "9 ธ.ค. 69" }
```

**`th_promptpay_payload`** `{ "target": "0812345678", "amount": "1250.50" }`

```json
{ "payload": "00020101021229370016A000000677010111011300668123456785802TH530376454071250.5063044157",
  "target_type": "mobile", "amount": "1250.50", "reusable": false }
```

Render `payload` as a QR code with any QR library. It only asks for money; it can never move money.

**`th_parse_address`** `{ "address": "12 ซ.สุขุมวิท 21 คลองเตยเหนือ 10110" }`

```json
{ "house_no": "12", "moo": null, "soi": "สุขุมวิท 21", "road": null, "building_or_village": null,
  "subdistrict": { "code": "103901", "name_th": "คลองเตยเหนือ", "name_en": "Khlong Toei Nuea" },
  "district": { "code": "1039", "name_th": "เขตวัฒนา", "name_en": "Vadhana" },
  "province": { "code": "10", "name_th": "กรุงเทพมหานคร", "name_en": "Bangkok" },
  "postcode": "10110", "match": "exact", "candidates": [], "warnings": [],
  "untrusted_fields": ["house_no", "moo", "soi", "road", "building_or_village"] }
```

`match` is `exact`, `partial`, `ambiguous` or `none`. When it is not `exact`, `candidates` lists up to 5 possible
areas; confirm with the user instead of picking one. Fields in `untrusted_fields` are copied from the input and are
not checked against any list.

**`th_lookup_postcode`** `{ "postcode": "12120" }`

```json
{ "postcode": "12120", "areas": [
  { "subdistrict": { "code": "130201", "name_th": "คลองหนึ่ง", "name_en": "Khlong Nueng" },
    "district": { "code": "1302", "name_th": "คลองหลวง", "name_en": "Khlong Luang" },
    "province": { "code": "13", "name_th": "ปทุมธานี", "name_en": "Pathum Thani" } }, … ] }
```

**`th_list_districts`** `{ "province": "นนทบุรี" }`

```json
{ "province": { "code": "12", "name_th": "นนทบุรี", "name_en": "Nonthaburi" },
  "districts": [ { "code": "1201", "name_th": "เมืองนนทบุรี", "name_en": "Mueang Nonthaburi" }, … ] }
```

**`th_is_holiday`** `{ "date": "2026-12-10" }`

```json
{ "date": "2026-12-10", "calendar": "government", "weekday_th": "พฤหัสบดี", "is_weekend": false,
  "is_holiday": true, "is_business_day": false,
  "holidays": [ { "name_th": "วันรัฐธรรมนูญ", "name_en": "Constitution Day", "kind": "fixed", "unverified": false } ],
  "data_as_of": "2026-12-09", "note": "… Special holidays announced after data_as_of are not included." }
```

**`th_list_holidays`** `{ "year": 2027, "calendar": "bank" }`

```json
{ "year_ce": 2027, "year_be": 2570, "calendar": "bank", "unverified_count": 0,
  "holidays": [ { "date": "2027-01-01", "name_th": "วันขึ้นปีใหม่", "name_en": "New Year's Day",
                  "calendars": ["bank"], "kind": "fixed", "source": "bot2570" }, … ],
  "sources": [ { "title": "ประกาศธนาคารแห่งประเทศไทย ที่ 37/2569 …", "url": "https://www.bot.or.th/…", "issued": "2026-08-25" } ],
  "data_as_of": "2026-12-09" }
```

**`th_next_business_day`** `{ "date": "2026-12-30", "n": 1, "calendar": "bank" }`

```json
{ "from": "2026-12-30", "n": 1, "calendar": "bank", "date": "2027-01-04",
  "skipped": [ { "date": "2026-12-31", "reason": "holiday" }, { "date": "2027-01-01", "reason": "holiday" },
               { "date": "2027-01-02", "reason": "weekend" }, { "date": "2027-01-03", "reason": "weekend" } ],
  "relied_on_unverified": false, "data_as_of": "2026-12-09" }
```

**`th_vat`** `{ "amount": "1070.00", "mode": "inclusive", "date": "2026-12-09" }`

```json
{ "net": "1000.00", "vat": "70.00", "gross": "1070.00", "rate": "7", "rate_valid_to": "2027-09-30",
  "source": { "title": "พระราชกฤษฎีกาฯ ว่าด้วยการลดอัตราภาษีมูลค่าเพิ่ม ฉบับที่ 807 พ.ศ. 2569 (ขยายถึง 30 ก.ย. 2570)",
              "url": "https://www.rd.go.th/fileadmin/user_upload/kormor/newlaw/dc807.pdf", "issued": "unknown (B.E. 2569; …)" },
  "data_as_of": "2026-12-09", "rounding": "half up to the satang" }
```

**`th_withholding_tax`** `{ "amount": "10000.00", "category": "service", "payee": "juristic", "date": "2026-12-09" }`

```json
{ "rate": "3", "tax": "300.00", "net_payable": "9700.00",
  "category_th": "ค่าจ้างทำของ / ค่าบริการ", "category_en": "Contract work / services",
  "source": { "title": "คำสั่งกรมสรรพากร ที่ ท.ป.4/2528 (แก้ไขเพิ่มเติมถึง ท.ป.371/2569)", "url": "https://www.rd.go.th/3479.html", … },
  "rate_valid_to": null, "data_as_of": "2026-12-09",
  "note": "Rate for the category you chose. Choosing the category is your decision; this is not tax advice. / …" }
```

See [examples/shop-assistant.md](examples/shop-assistant.md) for an online-shop assistant that uses the tools together.

## Install

Requires Node.js 20+.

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

> **From source instead of npm:** build it and point the config at the built file:
>
> ```bash
> git clone https://github.com/Dhipak0n4/thai-mcp.git
> cd thai-mcp && npm ci && npm run build
> ```
>
> then use `"command": "node", "args": ["/full/path/to/thai-mcp/dist/index.js"]`.

Put this in Claude Desktop's `claude_desktop_config.json` or Cursor's `mcp.json`.
`THAI_MCP_CONNECTORS` is optional; leave it out to enable all five connectors. An unknown name stops the server
with an error, so a typo cannot silently enable nothing.

## Data and attribution

**Addresses.** 77 provinces, 928 districts and 7,436 subdistricts with postcodes, from
[GeoThai/data](https://github.com/GeoThai/data) release v2026.12.7, licensed
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Credit: GeoThai. GeoThai builds on codes and names from
the Department of Provincial Administration (กรมการปกครอง), Thailand Post's postcode booklet 2558 and
thailand-geography-json (MIT). The data is bundled (compressed) in the package; full notices are in [NOTICE](NOTICE).

**Holidays.** Transcribed by hand from Thai government sources (Royal Gazette, thaigov.go.th, Bank of Thailand).
Every list returns its `sources`.

| Year | `government` | `bank` |
| --- | --- | --- |
| 2026 | covered (6 days `unverified`) | covered |
| 2027 | not covered yet (no Cabinet announcement as of 2026-12-09) | covered (ประกาศ ธปท. 37/2569) |

- `data_as_of` is the date the data was last checked. Special holidays announced after it are not included.
- `unverified: true` marks a day found only in news media, not in an official announcement yet.
  `th_next_business_day` reports `relied_on_unverified` when its answer depends on such a day.
- A year/calendar with no data returns the error `YEAR_NOT_COVERED` instead of guessing.
- The default calendar is `government`.

**Tax.** Rates are transcribed by hand from Revenue Department sources and every answer returns its `source`:
VAT from the Royal Decrees on the reduced rate listed at [rd.go.th/1603.html](https://www.rd.go.th/1603.html)
(decrees 790, 799, 807: 7 % from 2024-10-01 to 2027-09-30); withholding tax from order ท.ป.4/2528 as amended to
ท.ป.371/2569 ([rd.go.th/3479.html](https://www.rd.go.th/3479.html)), payments from 2026-01-01.

- `rate_valid_to` is the last day the rate is known to apply. A date outside the data returns `RATE_NOT_COVERED`;
  the tool never assumes a rate.
- Money is computed in whole satang with half-up rounding, never with floating point.
- Withholding tax covers payments by a company or other juristic person to Thai individuals and companies.
  Choosing the payment category is the user's decision. This is arithmetic from published rates, not tax advice.

## Develop

```bash
npm ci
npm test            # build + 105 tests, including PromptPay reference vectors and 100k-input fuzzing
npm run smoke       # starts the real server over stdio and calls all 12 tools
npm run check-pack  # checks what goes into the npm tarball
npm run audit       # runtime dependency audit
```

## Security

See [SECURITY.md](SECURITY.md). Report vulnerabilities privately, not in issues.

## Roadmap

Next: government holiday calendar 2027 (once announced), BOT exchange rates and BOT holiday API, Thailand Post
tracking. See `docs/TOS-CHECK.md` for the API terms checked so far.

MIT License. Bundled address data: CC BY 4.0 (see NOTICE).
