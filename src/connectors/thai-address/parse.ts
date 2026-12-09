/** Thai free-text address parser: splits free-text parts and resolves areas against the gazetteer. */
import { loadAddressDb, type AddressDb, type Area } from "./data.js";
import { canonicalProvinceAlias, nameKey, tokenizeAddress, type Token } from "./normalize.js";
import { cleanUntrusted } from "../../core/sanitize.js";

export interface AreaRef {
  code: string;
  name_th: string;
  name_en: string;
}
export type AddressWarning =
  | "POSTCODE_MISMATCH"
  | "PROVINCE_NOT_FOUND"
  | "DISTRICT_NOT_FOUND"
  | "SUBDISTRICT_NOT_FOUND"
  | "POSTCODE_NOT_FOUND";
export interface AddressCandidate {
  subdistrict: AreaRef;
  district: AreaRef;
  province: AreaRef;
  postcode: string | null;
}
export interface ParsedAddress {
  house_no: string | null;
  moo: string | null;
  soi: string | null;
  road: string | null;
  building_or_village: string | null;
  subdistrict: AreaRef | null;
  district: AreaRef | null;
  province: AreaRef | null;
  postcode: string | null;
  match: "exact" | "ambiguous" | "partial" | "none";
  candidates: AddressCandidate[]; // ≤ MAX_CANDIDATES
  warnings: AddressWarning[];
  untrusted_fields: ["house_no", "moo", "soi", "road", "building_or_village"];
}

export const FREE_TEXT_MAX = 100;
const MAX_CANDIDATES = 5;
/** Longest gazetteer name is 6 English words; joined keys longer than this cannot match. */
const MAX_NGRAM = 6;
const MAX_NAME_CHARS = 64;
const MAX_LABELS = 8; // labelled values kept per level
const POSTCODE = /^\d{5}$/;
const BUILDING = /^(หมู่บ้าน|อาคาร|คอนโด|ตึก|ชุมชน|หอพัก|แมนชั่น|โครงการ|อพาร์ท|อพาร์ต)/;
const MUEANG_KEYS = new Set(["เมือง", "mueang"]);

export function toAreaRef(a: Area): AreaRef {
  return { code: a.code, name_th: a.name_th, name_en: a.name_en };
}

/** Cleans untrusted text (controls, bidi, zero-width), then caps it at FREE_TEXT_MAX. */
function cap(raw: string | null): string | null {
  const s = cleanUntrusted(raw);
  if (s === null || s.length <= FREE_TEXT_MAX) return s;
  // Cut on a code-point boundary so no lone surrogate is left.
  let out = "";
  for (const ch of s) {
    if (out.length + ch.length > FREE_TEXT_MAX) break;
    out += ch;
  }
  return out;
}

let mueangCodes: string[] | undefined;
function allMueangDistricts(db: AddressDb): string[] {
  if (!mueangCodes) {
    mueangCodes = [];
    for (const d of db.districts.values()) if (d.name_th.startsWith("เมือง")) mueangCodes.push(d.code);
  }
  return mueangCodes;
}

export function provinceCodes(db: AddressDb, text: string): string[] {
  if (text.length > MAX_NAME_CHARS) return [];
  const alias = canonicalProvinceAlias(text);
  return db.provinceByName.get(nameKey(alias ?? text)) ?? [];
}

/** District codes for a name; "เมือง"/"Mueang" means เมือง<province> (all เมือง districts if province unknown). */
export function districtCodes(db: AddressDb, text: string, province: string | null): string[] {
  if (text.length > MAX_NAME_CHARS) return [];
  const key = nameKey(text);
  if (MUEANG_KEYS.has(key)) {
    const p = province === null ? undefined : db.provinces.get(province);
    if (p) return db.districtByName.get(nameKey(`เมือง${p.name_th}`)) ?? [];
    return allMueangDistricts(db);
  }
  return db.districtByName.get(key) ?? [];
}

function subdistrictCodes(db: AddressDb, text: string): string[] {
  if (text.length > MAX_NAME_CHARS) return [];
  return db.subdistrictByName.get(nameKey(text)) ?? [];
}

interface Hit {
  len: number;
  p: string[];
  d: string[];
  s: string[];
}

/** Longest gazetteer / alias match of unlabelled tokens starting at i (bounded n-gram). */
function matchAt(db: AddressDb, toks: Token[], i: number): Hit | null {
  let end = i;
  while (end < toks.length && end - i < MAX_NGRAM && toks[end]?.label === null && !/\d/.test(toks[end]?.text ?? "")) end++;
  for (let j = end; j > i; j--) {
    const joined = toks
      .slice(i, j)
      .map((t) => t.text)
      .join(" ");
    if (joined.length > MAX_NAME_CHARS) continue;
    const key = nameKey(joined);
    const alias = canonicalProvinceAlias(joined);
    const p = db.provinceByName.get(alias ? nameKey(alias) : key) ?? [];
    const d = alias ? [] : (db.districtByName.get(key) ?? []);
    const s = alias ? [] : (db.subdistrictByName.get(key) ?? []);
    if (p.length || d.length || s.length) return { len: j - i, p, d, s };
  }
  return null;
}

const within = (codes: string[], parents: string[] | null, n: number): string[] =>
  parents === null ? codes : codes.filter((c) => parents.includes(c.slice(0, n)));

const uniq = (xs: string[]): string[] => [...new Set(xs)];

export function parseAddress(input: string): ParsedAddress {
  const db = loadAddressDb();
  const toks = tokenizeAddress(input);
  const warnings = new Set<AddressWarning>();
  let house_no: string | null = null;
  let moo: string | null = null;
  let soi: string | null = null;
  let road: string | null = null;
  let building: string | null = null;
  let postcode: string | null = null;
  // Every labelled value per level, in order; the first one consistent with the levels above wins.
  const labelled: { subdistrict: string[]; district: string[]; province: string[] } = {
    subdistrict: [],
    district: [],
    province: [],
  };
  const hits: Hit[] = [];

  const hitCache = new Map<number, Hit | null>();
  const hitAt = (i: number): Hit | null => {
    if (!hitCache.has(i)) hitCache.set(i, matchAt(db, toks, i));
    return hitCache.get(i) ?? null;
  };
  /** Free text runs over unlabelled words until a label, postcode, village keyword or gazetteer hit. */
  const freeRun = (start: number): number => {
    let j = start;
    while (j < toks.length) {
      const t = toks[j] as Token;
      if (t.label !== null || POSTCODE.test(t.text) || BUILDING.test(t.text) || hitAt(j)) break;
      j++;
    }
    return j;
  };
  const joinTexts = (from: number, to: number): string =>
    toks
      .slice(from, to)
      .map((t) => t.text)
      .join(" ");

  for (let i = 0; i < toks.length; i++) {
    const t = toks[i] as Token;
    switch (t.label) {
      case "house_no":
        house_no ??= t.text;
        break;
      case "moo":
        moo ??= /^\d+/.exec(t.text)?.[0] ?? t.text;
        break;
      case "soi":
      case "road": {
        const end = freeRun(i + 1);
        const v = [t.text, joinTexts(i + 1, end)].filter((x) => x !== "").join(" ");
        if (t.label === "soi") soi ??= v;
        else road ??= v;
        i = end - 1;
        break;
      }
      case "subdistrict":
      case "district":
      case "province": {
        // "จ. Pathum Thani": extend with following unlabelled words while that resolves at this level.
        let text = t.text;
        let used = i;
        for (let j = i + 1; j < toks.length && j - i < MAX_NGRAM && toks[j]?.label === null; j++) {
          const cand = `${t.text} ${joinTexts(i + 1, j + 1)}`;
          const codes =
            t.label === "province"
              ? provinceCodes(db, cand)
              : t.label === "district"
                ? districtCodes(db, cand, null)
                : subdistrictCodes(db, cand);
          if (codes.length) {
            text = cand;
            used = j;
          }
        }
        if (labelled[t.label].length < MAX_LABELS) labelled[t.label].push(text);
        i = used;
        break;
      }
      default: {
        if (POSTCODE.test(t.text)) {
          postcode = t.text;
          break;
        }
        const h = hitAt(i);
        if (h) {
          hits.push(h);
          i += h.len - 1;
        } else if (BUILDING.test(t.text)) {
          const end = freeRun(i + 1);
          building ??= joinTexts(i, end);
          i = end - 1;
        }
        // other unlabelled words are ignored
      }
    }
  }

  // --- Resolve province, district, subdistrict (labels first, then unlabelled gazetteer hits).
  let P: string[] | null = null;
  let provinceHit: Hit | null = null;
  for (const text of labelled.province) {
    const c = provinceCodes(db, text);
    if (c.length) {
      P = c;
      break;
    }
  }
  if (labelled.province.length && P === null) warnings.add("PROVINCE_NOT_FOUND");
  if (P === null) {
    for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k] as Hit;
      if (h.p.length) {
        P = h.p;
        provinceHit = h;
        break;
      }
    }
  }

  let D: string[] | null = null;
  let districtHit: Hit | null = null;
  const singleP = P !== null && P.length === 1 ? (P[0] as string) : null;
  for (const text of labelled.district) {
    const c = within(districtCodes(db, text, singleP), P, 2);
    if (c.length) {
      D = c;
      break;
    }
  }
  if (labelled.district.length && D === null) warnings.add("DISTRICT_NOT_FOUND");
  if (D === null) {
    for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k] as Hit;
      if (h === provinceHit) continue;
      const c = within(h.d, P, 2);
      if (c.length) {
        D = c;
        districtHit = h;
        break;
      }
    }
  }

  let S: string[] | null = null;
  let sharedHit = false; // one unlabelled word named both district and subdistrict
  const sFilter = (codes: string[]): string[] => within(within(codes, D, 4), P, 2);
  for (const text of labelled.subdistrict) {
    const c = sFilter(subdistrictCodes(db, text));
    if (c.length) {
      S = c;
      break;
    }
  }
  if (labelled.subdistrict.length && S === null) warnings.add("SUBDISTRICT_NOT_FOUND");
  if (S === null) {
    const order = hits.filter((h) => h !== provinceHit && h !== districtHit);
    if (districtHit) order.push(districtHit); // a lone "คลองเตย" may name both levels
    for (const h of order) {
      const c = sFilter(h.s);
      if (c.length) {
        S = c;
        sharedHit = h === districtHit;
        break;
      }
    }
  }

  // --- Postcode.
  let pcCodes: string[] | null = null;
  if (postcode !== null) {
    pcCodes = db.byPostcode.get(postcode) ?? null;
    if (pcCodes === null) warnings.add("POSTCODE_NOT_FOUND");
  }
  let triples: string[] = S ?? [];
  if (pcCodes !== null) {
    if (S !== null) {
      const inPc = S.filter((c) => (pcCodes as string[]).includes(c));
      if (inPc.length) triples = inPc;
      else warnings.add("POSTCODE_MISMATCH");
    } else {
      const pool = sFilter(pcCodes);
      if (pool.length === 0 && (D !== null || P !== null)) warnings.add("POSTCODE_MISMATCH");
      else if (pool.length) {
        // Fill a level from the postcode only when every subdistrict under it shares that level.
        const ps = uniq(pcCodes.map((c) => c.slice(0, 2)));
        const ds = uniq(pcCodes.map((c) => c.slice(0, 4)));
        if (P === null && ps.length === 1) P = ps;
        if ((D === null || D.length > 1) && ds.length === 1) D = ds;
      }
    }
  }

  // --- Output.
  const area = (m: ReadonlyMap<string, Area>, c: string | undefined): AreaRef | null => {
    const a = c === undefined ? undefined : m.get(c);
    return a ? toAreaRef(a) : null;
  };
  let subdistrict: AreaRef | null = null;
  let district: AreaRef | null = null;
  let province: AreaRef | null = null;
  const candidates: AddressCandidate[] = [];
  if (triples.length >= 1) {
    const ds = uniq(triples.map((c) => c.slice(0, 4)));
    const ps = uniq(triples.map((c) => c.slice(0, 2)));
    if (triples.length === 1) subdistrict = area(db.subdistricts, triples[0]);
    if (ds.length === 1) district = area(db.districts, ds[0]);
    if (ps.length === 1) province = area(db.provinces, ps[0]);
    if (triples.length > 1) {
      for (const c of triples.slice(0, MAX_CANDIDATES)) {
        const s = db.subdistricts.get(c);
        const d = db.districts.get(c.slice(0, 4));
        const p = db.provinces.get(c.slice(0, 2));
        if (!s || !d || !p) continue;
        candidates.push({
          subdistrict: toAreaRef(s),
          district: toAreaRef(d),
          province: toAreaRef(p),
          postcode: postcode !== null && s.postcodes.includes(postcode) ? postcode : (s.postcodes[0] ?? null),
        });
      }
    }
  } else {
    const dSingle = D !== null && D.length === 1 ? D[0] : undefined;
    district = area(db.districts, dSingle);
    const pCode = P !== null && P.length === 1 ? P[0] : dSingle?.slice(0, 2);
    province = area(db.provinces, pCode);
  }

  const pcIssue = warnings.has("POSTCODE_MISMATCH") || warnings.has("POSTCODE_NOT_FOUND");
  let match: ParsedAddress["match"];
  if (triples.length > 1 && !pcIssue) match = "ambiguous";
  else if (subdistrict && district && province && warnings.size === 0 && (!sharedHit || pcCodes !== null))
    match = "exact"; // a lone shared word is exact only when a postcode confirms it
  else if (subdistrict || district || province || triples.length > 1) match = "partial";
  else match = "none";

  return {
    house_no: cap(house_no),
    moo: cap(moo),
    soi: cap(soi),
    road: cap(road),
    building_or_village: cap(building),
    subdistrict,
    district,
    province,
    postcode,
    match,
    candidates,
    warnings: [...warnings],
    untrusted_fields: ["house_no", "moo", "soi", "road", "building_or_village"],
  };
}
