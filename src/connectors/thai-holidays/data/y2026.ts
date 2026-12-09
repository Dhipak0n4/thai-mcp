/*
 * Thai holidays 2026 (B.E. 2569). Transcribed by hand on 2026-12-09 from these documents:
 *
 *  rk2562     ประกาศสำนักนายกรัฐมนตรี เรื่อง กำหนดวันหยุดราชการประจำปี (Cabinet resolution 21 May 2562),
 *             Royal Gazette vol. 136 special part 135 ง, announced 24 May 2562 (2019-05-24), published 27 May 2562.
 *             https://ratchakitcha.soc.go.th/documents/17082311.pdf
 *             Standing list of annual government holidays: fixed dates used below for the government calendar.
 *  tg12aug    thaigov.go.th news "ครม.เห็นชอบให้วันที่ 12 สิงหาคม ของทุกปี เป็นวันสำคัญของชาติไทย และวันหยุดราชการประจำปี",
 *             2026-07-21. https://www.thaigov.go.th/th/news/166703
 *  tgcab1110  thaigov.go.th Cabinet summary 10 Nov 2569, item 6 "การกำหนดวันหยุดราชการกรณีพิเศษ เนื่องในพระราชพิธี
 *             ถวายพระเพลิงพระบรมศพ ..." (Wed 16 Dec 2569 special government holiday), 2026-11-10.
 *             https://www.thaigov.go.th/uploads/document/74/2026/11/pdf/20261110173458_4547.pdf
 *             (list page: https://www.thaigov.go.th/th/news/171082)
 *  bot2569    bot.or.th "วันหยุดของสถาบันการเงิน", calendar 2569, per ประกาศ ธปท. ที่ 31/2568 เรื่อง วันหยุดตามประเพณีและ
 *             วันหยุดทำการเพิ่มเป็นกรณีพิเศษของสถาบันการเงินและสถาบันการเงินเฉพาะกิจ ประจำปี พ.ศ. 2569.
 *             https://www.bot.or.th/th/financial-institutions-holiday.html
 *             (calendar data: .../holidaycalendar_copy.model.2569.json on the same site; announcement PDF
 *             https://www.bot.or.th/content/dam/bot/fipcs/documents/FPG/2568/ThaiPDF/25680162.pdf was not read).
 *             Also the source of the 2569 lunar dates (Makha, Visakha, Asalha) used in the government calendar.
 *  bot1216    bot.or.th news ฉบับที่ 46/2569 (ประกาศ ธปท. ที่ 61/2569): Wed 16 Dec 2569 special financial-institution
 *             holiday, 2026-11-17. https://www.bot.or.th/th/news-and-media/news/news-20261117.html
 *  media2569  Thai PBS (news media, NOT official) "เปิดปฏิทินวันหยุดปี 2569 เช็กวันหยุดราชการ-วันหยุดพิเศษ-วันหยุดธนาคาร",
 *             2025-12-25. https://www.thaipbs.or.th/news/content/500481
 *             Only source for the government entries marked unverified (2 Jan special, 1 May, Ploughing Day,
 *             Khao Phansa, government substitution days 1 Jun and 7 Dec).
 *
 * Could not be read (kept for the record):
 *  - https://www.thaigov.go.th/news/contents/details/90256 (Cabinet 12 Nov 2567, special holidays 2568–2569): HTTP 404
 *  - https://www.thaigov.go.th/news/contents/details/90160 and .../ministry_details/90160: HTTP 404
 *  - https://www.soc.go.th/ : bot-protection challenge page (not bypassed)
 *  - https://www.bot.or.th/content/dam/bot/fipcs/documents/FPG/2568/ThaiPDF/25680162.pdf : not read
 *
 * Deliberately left out (area-limited, not nationwide): government 16 Oct 2569 (Bangkok only, Cabinet 19 May 2569,
 * https://www.thaigov.go.th/th/news/164228), government 28–29 Sep 2569 (Bangkok, Nonthaburi, Pathum Thani,
 * Samut Prakan, https://www.thaigov.go.th/th/news/169370), bank 16 Oct 2569 (Bangkok only, ประกาศ ธปท. ที่ 26/2569),
 * and the extra Islamic Bank / five southern provinces days listed by BOT.
 */
import type { YearData } from "../types.js";

const KING_RAMA9 =
  "วันคล้ายวันพระบรมราชสมภพ พระบาทสมเด็จพระบรมชนกาธิเบศร มหาภูมิพลอดุลยเดชมหาราช บรมนาถบพิตร วันชาติ และวันพ่อแห่งชาติ";
const KING_RAMA9_EN = "King Bhumibol Memorial Day, National Day and Father's Day";
const CHAKRI = "วันพระบาทสมเด็จพระพุทธยอดฟ้าจุฬาโลกมหาราช และวันที่ระลึกมหาจักรีบรมราชวงศ์";
const QUEEN = "วันเฉลิมพระชนมพรรษาสมเด็จพระนางเจ้าสุทิดา พัชรสุธาพิมลลักษณ พระบรมราชินี";
const KING = "วันเฉลิมพระชนมพรรษาพระบาทสมเด็จพระเจ้าอยู่หัว";

export const Y2026: YearData = {
  year: 2026,
  data_as_of: "2026-12-09",
  sources: {
    rk2562: {
      title: "ประกาศสำนักนายกรัฐมนตรี เรื่อง กำหนดวันหยุดราชการประจำปี (ราชกิจจานุเบกษา เล่ม 136 ตอนพิเศษ 135 ง)",
      url: "https://ratchakitcha.soc.go.th/documents/17082311.pdf",
      issued: "2019-05-24",
    },
    tg12aug: {
      title: "ครม.เห็นชอบให้วันที่ 12 สิงหาคม ของทุกปี เป็นวันสำคัญของชาติไทย และวันหยุดราชการประจำปี (thaigov.go.th)",
      url: "https://www.thaigov.go.th/th/news/166703",
      issued: "2026-07-21",
    },
    tgcab1110: {
      title: "สรุปข่าวการประชุมคณะรัฐมนตรี 10 พฤศจิกายน 2569 ข้อ 6 การกำหนดวันหยุดราชการกรณีพิเศษ เนื่องในพระราชพิธีถวายพระเพลิงพระบรมศพ",
      url: "https://www.thaigov.go.th/uploads/document/74/2026/11/pdf/20261110173458_4547.pdf",
      issued: "2026-11-10",
    },
    bot2569: {
      title: "ธปท. วันหยุดของสถาบันการเงิน ปี 2569 (ประกาศ ธปท. ที่ 31/2568)",
      url: "https://www.bot.or.th/th/financial-institutions-holiday.html",
      issued: "unknown (ประกาศ ธปท. ที่ 31/2568; page checked 2026-12-09)",
    },
    bot1216: {
      title: "ข่าว ธปท. ฉบับที่ 46/2569 กำหนดวันหยุดทำการของสถาบันการเงินและสถาบันการเงินเฉพาะกิจเพิ่มเป็นกรณีพิเศษ (ประกาศ ธปท. ที่ 61/2569)",
      url: "https://www.bot.or.th/th/news-and-media/news/news-20261117.html",
      issued: "2026-11-17",
    },
    media2569: {
      title: "Thai PBS: เปิดปฏิทินวันหยุดปี 2569 (news media, not an official source)",
      url: "https://www.thaipbs.or.th/news/content/500481",
      issued: "2025-12-25",
    },
  },
  covered: { government: true, bank: true },
  holidays: [
    // ---- government (วันหยุดราชการ) ----
    { date: "2026-01-01", name_th: "วันขึ้นปีใหม่", name_en: "New Year's Day", calendars: ["government"], kind: "fixed", source: "rk2562" },
    { date: "2026-01-02", name_th: "วันหยุดราชการเพิ่มเป็นกรณีพิเศษ", name_en: "Special holiday", calendars: ["government"], kind: "special", source: "media2569", unverified: true },
    { date: "2026-03-03", name_th: "วันมาฆบูชา", name_en: "Makha Bucha Day", calendars: ["government"], kind: "lunar", source: "bot2569" },
    { date: "2026-04-06", name_th: CHAKRI, name_en: "Chakri Memorial Day", calendars: ["government"], kind: "fixed", source: "rk2562" },
    { date: "2026-04-13", name_th: "วันสงกรานต์", name_en: "Songkran Festival", calendars: ["government"], kind: "fixed", source: "rk2562" },
    { date: "2026-04-14", name_th: "วันสงกรานต์", name_en: "Songkran Festival", calendars: ["government"], kind: "fixed", source: "rk2562" },
    { date: "2026-04-15", name_th: "วันสงกรานต์", name_en: "Songkran Festival", calendars: ["government"], kind: "fixed", source: "rk2562" },
    { date: "2026-05-01", name_th: "วันแรงงานแห่งชาติ", name_en: "National Labour Day", calendars: ["government"], kind: "fixed", source: "media2569", unverified: true },
    { date: "2026-05-04", name_th: "วันฉัตรมงคล", name_en: "Coronation Day", calendars: ["government"], kind: "fixed", source: "rk2562" },
    { date: "2026-05-13", name_th: "วันพระราชพิธีพืชมงคลจรดพระนังคัลแรกนาขวัญ", name_en: "Royal Ploughing Ceremony Day", calendars: ["government"], kind: "special", source: "media2569", unverified: true },
    { date: "2026-05-31", name_th: "วันวิสาขบูชา", name_en: "Visakha Bucha Day", calendars: ["government"], kind: "lunar", source: "bot2569" },
    { date: "2026-06-01", name_th: "ชดเชยวันวิสาขบูชา", name_en: "Substitute for Visakha Bucha Day", calendars: ["government"], kind: "substitute", source: "media2569", unverified: true },
    { date: "2026-06-03", name_th: QUEEN, name_en: "H.M. Queen Suthida's Birthday", calendars: ["government"], kind: "fixed", source: "rk2562" },
    { date: "2026-07-28", name_th: KING, name_en: "H.M. King's Birthday", calendars: ["government"], kind: "fixed", source: "rk2562" },
    { date: "2026-07-29", name_th: "วันอาสาฬหบูชา", name_en: "Asalha Bucha Day", calendars: ["government"], kind: "lunar", source: "bot2569" },
    { date: "2026-07-30", name_th: "วันเข้าพรรษา", name_en: "Buddhist Lent Day", calendars: ["government"], kind: "lunar", source: "media2569", unverified: true },
    { date: "2026-08-12", name_th: "วันคล้ายวันพระราชสมภพสมเด็จพระนางเจ้าสิริกิติ์ พระบรมราชินีนาถ พระบรมราชชนนีพันปีหลวง และวันแม่แห่งชาติ", name_en: "Queen Sirikit's Birthday Anniversary and National Mother's Day", calendars: ["government"], kind: "fixed", source: "tg12aug" },
    { date: "2026-10-13", name_th: "วันนวมินทรมหาราช", name_en: "King Bhumibol Memorial Day (Navaminda Maharaj Day)", calendars: ["government"], kind: "fixed", source: "rk2562" },
    { date: "2026-10-23", name_th: "วันปิยมหาราช", name_en: "Chulalongkorn Day", calendars: ["government"], kind: "fixed", source: "rk2562" },
    { date: "2026-12-05", name_th: KING_RAMA9, name_en: KING_RAMA9_EN, calendars: ["government"], kind: "fixed", source: "rk2562" },
    { date: "2026-12-07", name_th: `ชดเชย${KING_RAMA9}`, name_en: `Substitute for ${KING_RAMA9_EN}`, calendars: ["government"], kind: "substitute", source: "media2569", unverified: true },
    { date: "2026-12-10", name_th: "วันรัฐธรรมนูญ", name_en: "Constitution Day", calendars: ["government"], kind: "fixed", source: "rk2562" },
    { date: "2026-12-16", name_th: "วันหยุดราชการกรณีพิเศษ เนื่องในพระราชพิธีถวายพระเพลิงพระบรมศพ สมเด็จพระนางเจ้าสิริกิติ์ พระบรมราชินีนาถ พระบรมราชชนนีพันปีหลวง", name_en: "Special holiday: Royal Cremation of Queen Sirikit", calendars: ["government"], kind: "special", source: "tgcab1110" },
    { date: "2026-12-31", name_th: "วันสิ้นปี", name_en: "New Year's Eve", calendars: ["government"], kind: "fixed", source: "rk2562" },

    // ---- bank (วันหยุดตามประเพณีของสถาบันการเงิน) ----
    { date: "2026-01-01", name_th: "วันขึ้นปีใหม่", name_en: "New Year's Day", calendars: ["bank"], kind: "fixed", source: "bot2569" },
    { date: "2026-01-02", name_th: "วันหยุดทำการเพิ่มเป็นกรณีพิเศษ", name_en: "Special holiday", calendars: ["bank"], kind: "special", source: "bot2569" },
    { date: "2026-03-03", name_th: "วันมาฆบูชา", name_en: "Makha Bucha Day", calendars: ["bank"], kind: "lunar", source: "bot2569" },
    { date: "2026-04-06", name_th: CHAKRI, name_en: "Chakri Memorial Day", calendars: ["bank"], kind: "fixed", source: "bot2569" },
    { date: "2026-04-13", name_th: "วันสงกรานต์", name_en: "Songkran Festival", calendars: ["bank"], kind: "fixed", source: "bot2569" },
    { date: "2026-04-14", name_th: "วันสงกรานต์", name_en: "Songkran Festival", calendars: ["bank"], kind: "fixed", source: "bot2569" },
    { date: "2026-04-15", name_th: "วันสงกรานต์", name_en: "Songkran Festival", calendars: ["bank"], kind: "fixed", source: "bot2569" },
    { date: "2026-05-01", name_th: "วันแรงงานแห่งชาติ", name_en: "National Labour Day", calendars: ["bank"], kind: "fixed", source: "bot2569" },
    { date: "2026-05-04", name_th: "วันฉัตรมงคล", name_en: "Coronation Day", calendars: ["bank"], kind: "fixed", source: "bot2569" },
    { date: "2026-05-31", name_th: "วันวิสาขบูชา", name_en: "Visakha Bucha Day", calendars: ["bank"], kind: "lunar", source: "bot2569" },
    { date: "2026-06-01", name_th: "ชดเชยวันวิสาขบูชา", name_en: "Substitute for Visakha Bucha Day", calendars: ["bank"], kind: "substitute", source: "bot2569" },
    { date: "2026-06-03", name_th: QUEEN, name_en: "H.M. Queen Suthida's Birthday", calendars: ["bank"], kind: "fixed", source: "bot2569" },
    { date: "2026-07-28", name_th: KING, name_en: "H.M. King's Birthday", calendars: ["bank"], kind: "fixed", source: "bot2569" },
    { date: "2026-07-29", name_th: "วันอาสาฬหบูชา", name_en: "Asalha Bucha Day", calendars: ["bank"], kind: "lunar", source: "bot2569" },
    { date: "2026-08-12", name_th: "วันเฉลิมพระชนมพรรษาสมเด็จพระนางเจ้าสิริกิติ์ พระบรมราชินีนาถ พระบรมราชชนนีพันปีหลวง และวันแม่แห่งชาติ", name_en: "Queen Sirikit's Birthday Anniversary and National Mother's Day", calendars: ["bank"], kind: "fixed", source: "bot2569" },
    { date: "2026-10-13", name_th: "วันนวมินทรมหาราช", name_en: "King Bhumibol Memorial Day (Navaminda Maharaj Day)", calendars: ["bank"], kind: "fixed", source: "bot2569" },
    { date: "2026-10-23", name_th: "วันปิยมหาราช", name_en: "Chulalongkorn Day", calendars: ["bank"], kind: "fixed", source: "bot2569" },
    { date: "2026-12-05", name_th: KING_RAMA9, name_en: KING_RAMA9_EN, calendars: ["bank"], kind: "fixed", source: "bot2569" },
    { date: "2026-12-07", name_th: `ชดเชย${KING_RAMA9}`, name_en: `Substitute for ${KING_RAMA9_EN}`, calendars: ["bank"], kind: "substitute", source: "bot2569" },
    { date: "2026-12-10", name_th: "วันรัฐธรรมนูญ", name_en: "Constitution Day", calendars: ["bank"], kind: "fixed", source: "bot2569" },
    { date: "2026-12-16", name_th: "วันหยุดทำการเพิ่มเป็นกรณีพิเศษ", name_en: "Special holiday: Royal Cremation of Queen Sirikit", calendars: ["bank"], kind: "special", source: "bot1216" },
    { date: "2026-12-31", name_th: "วันสิ้นปี", name_en: "New Year's Eve", calendars: ["bank"], kind: "fixed", source: "bot2569" },
  ],
};
