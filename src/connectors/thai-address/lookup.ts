/** Postcode lookup and district / subdistrict lists. Errors use fixed text and never echo input. */
import { ThaiMcpError } from "../../core/errors.js";
import { loadAddressDb, type AddressDb } from "./data.js";
import { normalizeText } from "./normalize.js";
import { districtCodes, provinceCodes, toAreaRef, type AreaRef } from "./parse.js";

export interface PostcodeArea {
  subdistrict: AreaRef;
  district: AreaRef;
  province: AreaRef;
}

const byCode = (a: { code: string }, b: { code: string }): number => (a.code < b.code ? -1 : a.code > b.code ? 1 : 0);

function areaOrThrow(db: AddressDb, sCode: string): PostcodeArea {
  const s = db.subdistricts.get(sCode);
  const d = db.districts.get(sCode.slice(0, 4));
  const p = db.provinces.get(sCode.slice(0, 2));
  if (!s || !d || !p) throw new ThaiMcpError("DATA_UNAVAILABLE", "ไม่พบข้อมูลที่อยู่", "Address data is unavailable");
  return { subdistrict: toAreaRef(s), district: toAreaRef(d), province: toAreaRef(p) };
}

export function lookupPostcode(postcode: string): { postcode: string; areas: PostcodeArea[] } {
  const pc = normalizeText(postcode).replace(/ /g, "");
  if (!/^\d{5}$/.test(pc)) {
    throw new ThaiMcpError("POSTCODE_INVALID", "รหัสไปรษณีย์ต้องเป็นตัวเลข 5 หลัก", "Postcode must be 5 digits");
  }
  const db = loadAddressDb();
  const codes = db.byPostcode.get(pc);
  if (!codes || codes.length === 0) {
    throw new ThaiMcpError("POSTCODE_NOT_FOUND", "ไม่พบรหัสไปรษณีย์นี้", "Postcode not found");
  }
  return { postcode: pc, areas: [...codes].sort().map((c) => areaOrThrow(db, c)) };
}

const provinceNotFound = () => new ThaiMcpError("PROVINCE_NOT_FOUND", "ไม่พบจังหวัด", "Province not found");
const districtNotFound = () => new ThaiMcpError("DISTRICT_NOT_FOUND", "ไม่พบอำเภอ/เขต", "District not found");

export function listDistricts(q: {
  province?: string;
  district?: string;
}):
  | { province: AreaRef; districts: AreaRef[] }
  | { province: AreaRef; district: AreaRef; subdistricts: (AreaRef & { postcodes: string[] })[] } {
  const hasP = q.province !== undefined && normalizeText(q.province) !== "";
  const hasD = q.district !== undefined && normalizeText(q.district) !== "";
  if (!hasP && !hasD) {
    throw new ThaiMcpError("INVALID_ARGS", "ต้องระบุจังหวัดหรืออำเภอ/เขต", "Specify a province or a district");
  }
  const db = loadAddressDb();

  let pCode: string | null = null;
  if (hasP) {
    const pc = provinceCodes(db, q.province as string);
    if (pc.length !== 1) throw provinceNotFound();
    pCode = pc[0] as string;
  }

  if (!hasD) {
    const province = db.provinces.get(pCode as string);
    if (!province) throw provinceNotFound();
    const districts = [...db.districts.values()]
      .filter((d) => d.code.slice(0, 2) === pCode)
      .sort(byCode)
      .map(toAreaRef);
    return { province: toAreaRef(province), districts };
  }

  let dCodes = districtCodes(db, q.district as string, pCode);
  if (pCode !== null) dCodes = dCodes.filter((c) => c.slice(0, 2) === pCode);
  if (dCodes.length === 0) throw districtNotFound();
  if (dCodes.length > 1) {
    const names = [...new Set(dCodes.map((c) => c.slice(0, 2)))]
      .sort()
      .map((c) => db.provinces.get(c)?.name_en)
      .filter((n): n is string => n !== undefined)
      .slice(0, 10);
    throw new ThaiMcpError(
      "AMBIGUOUS_DISTRICT",
      "มีอำเภอ/เขตชื่อนี้หลายแห่ง โปรดระบุจังหวัด",
      `District name exists in several places; specify a province (${names.join(", ")})`,
    );
  }
  const dCode = dCodes[0] as string;
  const district = db.districts.get(dCode);
  const province = db.provinces.get(dCode.slice(0, 2));
  if (!district || !province) throw districtNotFound();
  const subdistricts = [...db.subdistricts.values()]
    .filter((s) => s.code.slice(0, 4) === dCode)
    .sort(byCode)
    .map((s) => ({ ...toAreaRef(s), postcodes: [...s.postcodes] }));
  return { province: toAreaRef(province), district: toAreaRef(district), subdistricts };
}
