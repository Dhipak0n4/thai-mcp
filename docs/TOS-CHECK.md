# API terms check — Tier 0–1 (checked 2026-12-09)

Status: ✅ usable now · ⚠️ usable with conditions to confirm · ❌ no public official API found

| Connector | Official source | Access | Status | Open questions |
| --- | --- | --- | --- | --- |
| thai-id-utils | Mod-11 algorithm (offline) | none | ✅ shipped v0.1 | — |
| promptpay-qr | EMVCo QR + BOT Thai QR spec (offline) | none | ✅ shipped v0.1, matches dtinth/promptpay-qr vectors | — |
| thai-address | GeoThai/data https://github.com/GeoThai/data, tag v2026.12.7 (bundled offline, no runtime network) | none; licence CC BY 4.0 | ✅ shipped v0.2 | Codes/names from the Department of Provincial Administration (DOPA); postcodes from thailand-geography-json (MIT) + Thailand Post booklet 2558; attribution kept in NOTICE. data.go.th was tried first: DGA Open Government License v1.0 permits reuse with attribution, but there is no national downloadable file (the "ข้อมูลรหัสไปรษณีย์ (Zipcode)" dataset from the Comptroller General's Department is an HTML link only; DOPA code tables exist per province only). |
| bot-rates | BOT API Portal, portal.api.bot.or.th | free account + app token | ⚠️ | Read the portal's terms on redistribution/caching. Since 2025-04-01 BOT dropped 29 currencies from its exchange-rate API. |
| thai-holidays | Static data transcribed by hand (no runtime network) from Thai government websites. 2026: government = ประกาศสำนักนายกรัฐมนตรี กำหนดวันหยุดราชการประจำปี (Royal Gazette 136/135 ง, 2019) + thaigov.go.th Cabinet news (12 Aug, 21 Jul 2569; 16 Dec special, Cabinet 10 Nov 2569) + BOT lunar dates, with 6 days marked unverified (news media only); bank = BOT holiday page 2569 (ประกาศ ธปท. 31/2568) + ประกาศ ธปท. 61/2569 (16 Dec). 2027: bank = ประกาศ ธปท. 37/2569 (Royal Gazette 143/202 ง, 2026-08-25); government not covered (no Cabinet resolution found as of 2026-12-09). | none | ✅ shipped v0.2 (static data, data_as_of 2026-12-09) | BOT API "Financial Institutions' Holidays" is not used yet (BotApiProvider stub only, not registered); the owner needs a BOT API Portal account and must read its terms before it can be wired. Government 2027 must be added once the Cabinet announces it. |
| dbd-company | opendata.dbd.go.th / bdex.dbd.go.th | open download | ⚠️ | Datasets seen are statistics under "Open Data Common"; a per-company lookup API was not found. Check whether a juristic-person-level dataset exists and may be redistributed. Third parties that scrape DBD are not an option. |
| data-go-th | data.go.th CKAN API (`/api/3/action/package_search`) | free API key (registration) | ⚠️ | Conditions of use PDF requires registration for a key; check rate limits and per-dataset licences. |
| thailand-post | Thailand Post Track & Trace API (token) | free token from Thailand Post | ⚠️ | Confirm current endpoint, daily limits and commercial-use terms on the official developer page. |
| flash / kerry (KEX) / J&T | no public developer docs found | partner/merchant accounts | ❌ for now | Ask each carrier for partner API access, or use a licensed aggregator (AfterShip, TrackingMore, Ship24). |

Next action: open accounts for BOT API Portal, data.go.th and Thailand Post (the user must do this: account creation and terms acceptance are theirs).
