/*
 * Thai VAT rate periods. Transcribed by hand on 2026-12-09 from the Revenue Department's Royal Decree index
 * https://www.rd.go.th/1603.html (พระราชกฤษฎีกาออกตามความในประมวลรัษฎากร), which lists:
 *
 *  dc790  ฉบับที่ 790 พ.ศ. 2567 การขยายเวลาการลดอัตราภาษีมูลค่าเพิ่ม ถึงวันที่ 30 กันยายน พ.ศ. 2568 (amends ฉบับที่ 646)
 *  dc799  ฉบับที่ 799 พ.ศ. 2568 การขยายเวลาการลดอัตราภาษีมูลค่าเพิ่ม ถึงวันที่ 30 กันยายน พ.ศ. 2569 (amends ฉบับที่ 646)
 *  dc807  ฉบับที่ 807 พ.ศ. 2569 การขยายเวลาการลดอัตราภาษีมูลค่าเพิ่ม ถึงวันที่ 30 กันยายน พ.ศ. 2570 (amends ฉบับที่ 646)
 *
 * Each decree extends the reduced rate from the day after the previous one ends; decree 780 (B.E. 2566) ended
 * on 30 Sep 2567, so dc790 starts 1 Oct 2567 (2024-10-01). The reduced rate is 6.3 % VAT plus 0.7 % local tax
 * (1/9 of VAT) = 7 % in total; the tool returns the total. The decree PDFs themselves were not opened; the end
 * dates and titles are from the official index. Earlier periods are left out (RATE_NOT_COVERED).
 * After 2027-09-30 the statutory rate applies unless a new decree is issued: the tool refuses those dates.
 */
import type { TaxData } from "../types.js";

const RD_INDEX = "https://www.rd.go.th/1603.html";

export const VAT: TaxData<"vat"> = {
  data_as_of: "2026-12-09",
  sources: {
    dc790: {
      title: "พระราชกฤษฎีกาฯ ว่าด้วยการลดอัตราภาษีมูลค่าเพิ่ม ฉบับที่ 790 พ.ศ. 2567 (ขยายถึง 30 ก.ย. 2568)",
      url: "https://www.rd.go.th/fileadmin/user_upload/kormor/newlaw/dc790.pdf",
      issued: `unknown (B.E. 2567; listed on ${RD_INDEX}, checked 2026-12-09)`,
    },
    dc799: {
      title: "พระราชกฤษฎีกาฯ ว่าด้วยการลดอัตราภาษีมูลค่าเพิ่ม ฉบับที่ 799 พ.ศ. 2568 (ขยายถึง 30 ก.ย. 2569)",
      url: "https://www.rd.go.th/fileadmin/user_upload/kormor/newlaw/dc799.pdf",
      issued: `unknown (B.E. 2568; listed on ${RD_INDEX}, checked 2026-12-09)`,
    },
    dc807: {
      title: "พระราชกฤษฎีกาฯ ว่าด้วยการลดอัตราภาษีมูลค่าเพิ่ม ฉบับที่ 807 พ.ศ. 2569 (ขยายถึง 30 ก.ย. 2570)",
      url: "https://www.rd.go.th/fileadmin/user_upload/kormor/newlaw/dc807.pdf",
      issued: `unknown (B.E. 2569; listed on ${RD_INDEX}, checked 2026-12-09)`,
    },
  },
  periods: {
    vat: [
      { rate_bp: 700, valid_from: "2024-10-01", valid_to: "2025-09-30", source: "dc790" },
      { rate_bp: 700, valid_from: "2025-10-01", valid_to: "2026-09-30", source: "dc799" },
      { rate_bp: 700, valid_from: "2026-10-01", valid_to: "2027-09-30", source: "dc807" },
    ],
  },
};
