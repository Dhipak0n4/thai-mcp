/*
 * Thai holidays 2027 (B.E. 2570). Transcribed by hand on 2026-12-09 from these documents:
 *
 *  bot2570  ประกาศธนาคารแห่งประเทศไทย ที่ 37/2569 เรื่อง วันหยุดตามประเพณีของสถาบันการเงินและสถาบันการเงินเฉพาะกิจ
 *           ประจำปี พ.ศ. 2570; Royal Gazette vol. 143 special part 202 ง, 25 Aug 2569 (2026-08-25); BOT covering
 *           letter 27 Aug 2569. https://www.bot.or.th/content/dam/bot/fipcs/documents/FPG/2569/ThaiPDF/25690175.pdf
 *           Dates read from the BOT page https://www.bot.or.th/th/financial-institutions-holiday.html (calendar 2570,
 *           .../holidaycalendar_copy.model.2570.json on the same site) and cross-checked against the day numbers
 *           in the PDF (its Thai text layer could not be extracted, the digits could).
 *           Weekend observance days named in the substitution entries ("ชดเชย... (วันอาทิตย์ที่ 21 กุมภาพันธ์ 2570)")
 *           are listed too, from the same text.
 *
 * Government calendar 2570: NOT covered. As of 2026-12-09 no Cabinet resolution or Secretariat of the Cabinet
 * document listing the 2570 annual government holidays was found on thaigov.go.th (Cabinet summaries of 22 Sep,
 * 29 Sep, 6/14/20 Oct, 3/10 Nov, 1/8 Dec 2569 checked; 4 Nov PDF
 * https://www.thaigov.go.th/uploads/document/74/2026/11/pdf/20261104083410_1128.pdf has no holiday item),
 * and https://www.soc.go.th/ could not be read (bot-protection challenge). The tools refuse government 2027.
 *
 * Deliberately left out (not nationwide): extra Islamic Bank / five southern provinces days listed by BOT.
 */
import type { YearData } from "../types.js";

const KING_RAMA9 =
  "วันคล้ายวันพระบรมราชสมภพพระบาทสมเด็จพระบรมชนกาธิเบศร มหาภูมิพลอดุลยเดชมหาราช บรมนาถบพิตร วันชาติ และวันพ่อแห่งชาติ";
const KING_RAMA9_EN = "King Bhumibol Memorial Day, National Day and Father's Day";

export const Y2027: YearData = {
  year: 2027,
  data_as_of: "2026-12-09",
  sources: {
    bot2570: {
      title: "ประกาศธนาคารแห่งประเทศไทย ที่ 37/2569 เรื่อง วันหยุดตามประเพณีของสถาบันการเงินและสถาบันการเงินเฉพาะกิจ ประจำปี พ.ศ. 2570",
      url: "https://www.bot.or.th/content/dam/bot/fipcs/documents/FPG/2569/ThaiPDF/25690175.pdf",
      issued: "2026-08-25",
    },
  },
  covered: { government: false, bank: true },
  holidays: [
    { date: "2027-01-01", name_th: "วันขึ้นปีใหม่", name_en: "New Year's Day", calendars: ["bank"], kind: "fixed", source: "bot2570" },
    { date: "2027-02-21", name_th: "วันมาฆบูชา", name_en: "Makha Bucha Day", calendars: ["bank"], kind: "lunar", source: "bot2570" },
    { date: "2027-02-22", name_th: "ชดเชยวันมาฆบูชา", name_en: "Substitute for Makha Bucha Day", calendars: ["bank"], kind: "substitute", source: "bot2570" },
    { date: "2027-04-06", name_th: "วันพระบาทสมเด็จพระพุทธยอดฟ้าจุฬาโลกมหาราช และวันที่ระลึกมหาจักรีบรมราชวงศ์", name_en: "Chakri Memorial Day", calendars: ["bank"], kind: "fixed", source: "bot2570" },
    { date: "2027-04-13", name_th: "วันสงกรานต์", name_en: "Songkran Festival", calendars: ["bank"], kind: "fixed", source: "bot2570" },
    { date: "2027-04-14", name_th: "วันสงกรานต์", name_en: "Songkran Festival", calendars: ["bank"], kind: "fixed", source: "bot2570" },
    { date: "2027-04-15", name_th: "วันสงกรานต์", name_en: "Songkran Festival", calendars: ["bank"], kind: "fixed", source: "bot2570" },
    { date: "2027-05-01", name_th: "วันแรงงานแห่งชาติ", name_en: "National Labour Day", calendars: ["bank"], kind: "fixed", source: "bot2570" },
    { date: "2027-05-03", name_th: "ชดเชยวันแรงงานแห่งชาติ", name_en: "Substitute for National Labour Day", calendars: ["bank"], kind: "substitute", source: "bot2570" },
    { date: "2027-05-04", name_th: "วันฉัตรมงคล", name_en: "Coronation Day", calendars: ["bank"], kind: "fixed", source: "bot2570" },
    { date: "2027-05-20", name_th: "วันวิสาขบูชา", name_en: "Visakha Bucha Day", calendars: ["bank"], kind: "lunar", source: "bot2570" },
    { date: "2027-06-03", name_th: "วันเฉลิมพระชนมพรรษา สมเด็จพระนางเจ้าสุทิดา พัชรสุธาพิมลลักษณ พระบรมราชินี", name_en: "H.M. Queen Suthida's Birthday", calendars: ["bank"], kind: "fixed", source: "bot2570" },
    { date: "2027-07-18", name_th: "วันอาสาฬหบูชา", name_en: "Asalha Bucha Day", calendars: ["bank"], kind: "lunar", source: "bot2570" },
    { date: "2027-07-19", name_th: "ชดเชยวันอาสาฬหบูชา", name_en: "Substitute for Asalha Bucha Day", calendars: ["bank"], kind: "substitute", source: "bot2570" },
    { date: "2027-07-28", name_th: "วันเฉลิมพระชนมพรรษาพระบาทสมเด็จพระเจ้าอยู่หัว", name_en: "H.M. King's Birthday", calendars: ["bank"], kind: "fixed", source: "bot2570" },
    { date: "2027-08-12", name_th: "วันคล้ายวันพระราชสมภพ สมเด็จพระนางเจ้าสิริกิติ์ พระบรมราชินีนาถ พระบรมราชชนนีพันปีหลวง และวันแม่แห่งชาติ", name_en: "Queen Sirikit's Birthday Anniversary and National Mother's Day", calendars: ["bank"], kind: "fixed", source: "bot2570" },
    { date: "2027-10-13", name_th: "วันนวมินทรมหาราช", name_en: "King Bhumibol Memorial Day (Navaminda Maharaj Day)", calendars: ["bank"], kind: "fixed", source: "bot2570" },
    { date: "2027-10-23", name_th: "วันปิยมหาราช", name_en: "Chulalongkorn Day", calendars: ["bank"], kind: "fixed", source: "bot2570" },
    { date: "2027-10-25", name_th: "ชดเชยวันปิยมหาราช", name_en: "Substitute for Chulalongkorn Day", calendars: ["bank"], kind: "substitute", source: "bot2570" },
    { date: "2027-12-05", name_th: KING_RAMA9, name_en: KING_RAMA9_EN, calendars: ["bank"], kind: "fixed", source: "bot2570" },
    { date: "2027-12-06", name_th: `ชดเชย${KING_RAMA9}`, name_en: `Substitute for ${KING_RAMA9_EN}`, calendars: ["bank"], kind: "substitute", source: "bot2570" },
    { date: "2027-12-10", name_th: "วันรัฐธรรมนูญ", name_en: "Constitution Day", calendars: ["bank"], kind: "fixed", source: "bot2570" },
    { date: "2027-12-31", name_th: "วันสิ้นปี", name_en: "New Year's Eve", calendars: ["bank"], kind: "fixed", source: "bot2570" },
  ],
};
