<div align="center">

# 🇹🇭 thai-mcp

**เลขบัตรประชาชน จำนวนเงินเป็นตัวหนังสือ วันที่ พ.ศ. QR พร้อมเพย์ ที่อยู่ และวันหยุด — สำหรับ AI agent**

[MCP](https://modelcontextprotocol.io) server ที่ให้ Claude, ChatGPT, Cursor หรือ agent ที่เขียนเอง
จัดการข้อมูลแบบไทยได้ถูกต้อง แทนการเดา

[![CI](https://github.com/Dhipak0n4/thai-mcp/actions/workflows/ci.yml/badge.svg)](https://github.com/Dhipak0n4/thai-mcp/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/thai-mcp)](https://www.npmjs.com/package/thai-mcp)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![Node 20+](https://img.shields.io/badge/node-%3E%3D20-339933?logo=node.js&logoColor=white)
![12 tools](https://img.shields.io/badge/tools-12-8A2BE2)
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/Dhipak0n4/thai-mcp/badge)](https://scorecard.dev/viewer/?uri=github.com/Dhipak0n4/thai-mcp)
![Offline](https://img.shields.io/badge/network-offline-success)

[English](README.md) · **ภาษาไทย**

[เครื่องมือ](#เครื่องมือ) · [ตัวอย่าง](#ตัวอย่าง) · [ติดตั้ง](#ติดตั้ง) · [ข้อมูล](#ข้อมูลและการให้เครดิต) · [นักพัฒนา](#สำหรับนักพัฒนา)

</div>

---

### ทำไมต้องมี

AI เก่งหลายเรื่อง แต่เรื่องเฉพาะของไทยมักพลาด เช่น เขียนจำนวนเงินเป็นตัวหนังสือผิด แปลง พ.ศ. ผิดปี
เดาตำบลจากที่อยู่ที่พิมพ์มาไม่ครบ หรือนัดส่งของตรงวันหยุดธนาคาร thai-mcp ให้เครื่องมือที่ตอบเรื่องเหล่านี้ได้ตรง

- 🔒 **ปลอดภัย** — อ่านอย่างเดียว ทำงานในเครื่องทั้งหมด ไม่ต่อเน็ต ไม่ต้องมีบัญชี ไม่ต้องใช้รหัสลับ
- 🪪 **รักษาความเป็นส่วนตัว** — เลข 13 หลักคืนแบบปิดบัง ข้อความ error ไม่สะท้อนข้อมูลที่ป้อน
- 🧭 **ไม่เดา** — ที่อยู่กำกวมจะคืนตัวเลือกให้ถาม ปีที่ไม่มีข้อมูลวันหยุดจะแจ้ง error
- 📦 **เล็ก** — dependency ตอนรันแค่ 2 ตัว ทั้งแพ็กเกจรวมข้อมูลที่อยู่ประมาณ 140 kB

## เครื่องมือ

| Connector | Tool | ทำอะไร |
| --- | --- | --- |
| `thai-id-utils` | `th_validate_id` | ตรวจเลขบัตรประชาชน / เลขนิติบุคคล 13 หลักด้วยหลักตรวจสอบ คืนค่าแบบปิดบังเลข |
| `thai-id-utils` | `th_baht_text` | เขียนจำนวนเงินเป็นตัวหนังสือ แบบในใบเสร็จและเช็ค |
| `thai-id-utils` | `th_date_convert` | แปลง ค.ศ. ↔ พ.ศ. พร้อมรูปแบบวันที่ไทยแบบเต็ม/ย่อ และวันในสัปดาห์ |
| `promptpay-qr` | `th_promptpay_payload` | สร้างข้อความ QR พร้อมเพย์ จากเบอร์มือถือ / เลขประจำตัว / e-Wallet ใส่ยอดได้ (ไม่เกิน 1,000,000 บาท) เป็นแค่การขอรับเงิน |
| `thai-address` | `th_parse_address` | แยกที่อยู่ภาษาไทยหรืออังกฤษที่พิมพ์มาอิสระ แล้วเทียบกับรายชื่อพื้นที่ทางการ |
| `thai-address` | `th_lookup_postcode` | ดูตำบล อำเภอ จังหวัด ของรหัสไปรษณีย์ 5 หลัก |
| `thai-address` | `th_list_districts` | รายชื่ออำเภอของจังหวัด หรือรายชื่อตำบลของอำเภอพร้อมรหัสไปรษณีย์ |
| `thai-holidays` | `th_is_holiday` | วันนี้เป็นวันหยุดสุดสัปดาห์ วันหยุด หรือวันทำการ ตามปฏิทิน `government` (ราชการ) หรือ `bank` (ธนาคาร) |
| `thai-holidays` | `th_list_holidays` | วันหยุดทั้งปี พร้อมแหล่งที่มาและจำนวนวันที่ยังไม่ยืนยัน |
| `thai-holidays` | `th_next_business_day` | วันทำการที่ N นับจากวันที่ให้ พร้อมวันที่ข้ามไป |
| `thai-tax` | `th_vat` | แยกยอดก่อน VAT, VAT และยอดรวม ที่อัตรา 7% ตามวันที่ (ราคารวมหรือไม่รวม VAT) |
| `thai-tax` | `th_withholding_tax` | ภาษีหัก ณ ที่จ่ายที่บริษัทต้องหัก ตามประเภทเงินได้และประเภทผู้รับ รวมอัตรา e-WHT |

## ตัวอย่าง

ผลจริงจาก v0.2.0 (รายการยาวตัดด้วย `…`)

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

นำ `payload` ไปสร้างรูป QR ด้วยไลบรารี QR ใดก็ได้ เป็นการขอรับเงินเท่านั้น โอนเงินออกไม่ได้

**`th_parse_address`** `{ "address": "12 ซ.สุขุมวิท 21 คลองเตยเหนือ 10110" }`

```json
{ "house_no": "12", "moo": null, "soi": "สุขุมวิท 21", "road": null, "building_or_village": null,
  "subdistrict": { "code": "103901", "name_th": "คลองเตยเหนือ", "name_en": "Khlong Toei Nuea" },
  "district": { "code": "1039", "name_th": "เขตวัฒนา", "name_en": "Vadhana" },
  "province": { "code": "10", "name_th": "กรุงเทพมหานคร", "name_en": "Bangkok" },
  "postcode": "10110", "match": "exact", "candidates": [], "warnings": [],
  "untrusted_fields": ["house_no", "moo", "soi", "road", "building_or_village"] }
```

`match` มีค่า `exact`, `partial`, `ambiguous` หรือ `none` ถ้าไม่ใช่ `exact` จะมี `candidates` ไม่เกิน 5 พื้นที่
ให้ถามลูกค้ายืนยัน อย่าเลือกเอง ส่วนช่องใน `untrusted_fields` คัดลอกมาจากข้อความที่ป้อน ไม่ได้ตรวจกับรายชื่อใด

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
  "data_as_of": "2026-12-09", "note": "วันหยุดพิเศษที่ประกาศหลังวันที่ data_as_of ไม่รวมอยู่ในข้อมูลนี้ / …" }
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

ดูตัวอย่างผู้ช่วยร้านค้าออนไลน์ที่ใช้เครื่องมือหลายตัวร่วมกันใน [examples/shop-assistant.md](examples/shop-assistant.md)

## ติดตั้ง

ต้องมี Node.js 20 ขึ้นไป ใส่ใน `claude_desktop_config.json` (Claude Desktop) หรือ `mcp.json` (Cursor):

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

> **ถ้าจะรันจากซอร์สแทน npm** ให้ build แล้วชี้ config ไปที่ไฟล์ที่ build แล้ว:
>
> ```bash
> git clone https://github.com/Dhipak0n4/thai-mcp.git
> cd thai-mcp && npm ci && npm run build
> ```
>
> แล้วใช้ `"command": "node", "args": ["/path/เต็ม/ไปที่/thai-mcp/dist/index.js"]`

`THAI_MCP_CONNECTORS` ใส่หรือไม่ใส่ก็ได้ ถ้าไม่ใส่จะเปิดทั้ง 5 connector ถ้าใส่ชื่อที่ไม่รู้จัก server จะหยุดพร้อมแจ้ง error
พิมพ์ผิดจึงไม่ทำให้ปิดทุกตัวโดยไม่รู้ตัว

## ข้อมูลและการให้เครดิต

**ที่อยู่** 77 จังหวัด 928 อำเภอ 7,436 ตำบล พร้อมรหัสไปรษณีย์ จาก [GeoThai/data](https://github.com/GeoThai/data)
รุ่น v2026.12.7 สัญญาอนุญาต [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) เครดิต: GeoThai
ซึ่งใช้รหัสและชื่อจากกรมการปกครอง สมุดรหัสไปรษณีย์ 2558 ของไปรษณีย์ไทย และ thailand-geography-json (MIT)
ข้อมูลถูกบีบอัดรวมไว้ในแพ็กเกจ ประกาศลิขสิทธิ์ฉบับเต็มอยู่ใน [NOTICE](NOTICE)

**วันหยุด** คัดลอกด้วยมือจากแหล่งราชการไทย (ราชกิจจานุเบกษา, thaigov.go.th, ธนาคารแห่งประเทศไทย)
ทุกรายการคืน `sources` มาด้วย

| ปี | `government` (ราชการ) | `bank` (ธนาคาร) |
| --- | --- | --- |
| 2569 (2026) | มีข้อมูล (6 วันยัง `unverified`) | มีข้อมูล |
| 2570 (2027) | ยังไม่มี (ครม. ยังไม่ประกาศ ณ 9 ธ.ค. 2569) | มีข้อมูล (ประกาศ ธปท. ที่ 37/2569) |

- `data_as_of` คือวันที่ตรวจข้อมูลล่าสุด วันหยุดพิเศษที่ประกาศหลังจากนั้นจะไม่มีในข้อมูล
- `unverified: true` คือวันที่พบแค่ในข่าว ยังไม่พบในประกาศทางการ ถ้าคำตอบของ `th_next_business_day`
  ขึ้นกับวันแบบนี้ จะบอกใน `relied_on_unverified`
- ปี/ปฏิทินที่ไม่มีข้อมูลจะได้ error `YEAR_NOT_COVERED` แทนการเดา
- ปฏิทินค่าเริ่มต้นคือ `government`

**ภาษี** อัตราคัดลอกด้วยมือจากเอกสารของกรมสรรพากร และทุกคำตอบส่ง `source` กลับมา:
VAT จากพระราชกฤษฎีกาว่าด้วยการลดอัตราภาษีมูลค่าเพิ่มที่ [rd.go.th/1603.html](https://www.rd.go.th/1603.html)
(ฉบับที่ 790, 799, 807: 7% ตั้งแต่ 2024-10-01 ถึง 2027-09-30) ภาษีหัก ณ ที่จ่ายจากคำสั่ง ท.ป.4/2528 แก้ไขถึง
ท.ป.371/2569 ([rd.go.th/3479.html](https://www.rd.go.th/3479.html)) สำหรับการจ่ายตั้งแต่ 2026-01-01

- `rate_valid_to` คือวันสุดท้ายที่รู้ว่าอัตรานี้ใช้ วันที่อยู่นอกข้อมูลจะได้ error `RATE_NOT_COVERED` ไม่เดาอัตรา
- คำนวณเงินเป็นสตางค์จำนวนเต็ม ปัดเศษครึ่งขึ้น ไม่ใช้ทศนิยมลอยตัว
- ภาษีหัก ณ ที่จ่ายครอบคลุมกรณีบริษัทหรือนิติบุคคลจ่ายให้บุคคลธรรมดาหรือบริษัทในไทย การเลือกประเภทเงินได้เป็นการตัดสินใจของผู้ใช้
  เป็นการคำนวณจากอัตราที่ประกาศ ไม่ใช่คำแนะนำทางภาษี

## ความปลอดภัย

- ไม่มีการเชื่อมต่อเครือข่ายขณะทำงาน
- QR พร้อมเพย์เป็นแค่ "ขอรับเงิน" โอนเงินไม่ได้
- ไม่คืนเลขบัตรเต็ม และข้อความ error ไม่สะท้อนข้อมูลที่ป้อน
- เลข 13 หลักต้องผ่านหลักตรวจสอบ ป้องกันพิมพ์ผิดแล้วเงินไปผิดคน
- ข้อความที่ป้อนทุกช่องมีความยาวจำกัด
- ข้อความจากลูกค้า (บ้านเลขที่ ถนน ฯลฯ) ถูกล้างอักขระควบคุม bidi และ zero-width ก่อนส่งคืน
- GitHub Actions ปักหมุดด้วย SHA ตรวจด้วย CodeQL และ OpenSSF Scorecard และเผยแพร่ npm ผ่าน OIDC พร้อม provenance

รายละเอียดใน [SECURITY.md](SECURITY.md) — แจ้งช่องโหว่แบบส่วนตัว อย่าเปิด issue สาธารณะ

## สำหรับนักพัฒนา

```bash
npm ci
npm test            # build + 105 tests รวมชุดทดสอบ PromptPay อ้างอิง และ fuzz 100,000 ค่า
npm run smoke       # เปิด server จริงผ่าน stdio แล้วเรียกครบ 12 เครื่องมือ
npm run check-pack  # ตรวจไฟล์ที่จะอยู่ในแพ็กเกจ npm
npm run audit       # ตรวจช่องโหว่ของ dependency ที่ใช้ตอนรัน
```

## แผนต่อไป

ปฏิทินวันหยุดราชการ 2570 (เมื่อ ครม. ประกาศ), อัตราแลกเปลี่ยนและวันหยุดจาก BOT API, ติดตามพัสดุไปรษณีย์ไทย
ดูผลตรวจเงื่อนไข API ใน `docs/TOS-CHECK.md`

MIT License ข้อมูลที่อยู่ที่รวมมา: CC BY 4.0 (ดู NOTICE)
