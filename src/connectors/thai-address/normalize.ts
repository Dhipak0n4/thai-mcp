/** Text normalisation and address tokenising for Thai addresses. */

const ZERO_WIDTH = /[​-‍⁠﻿]/g;
const LEVEL_PREFIXES = ["จังหวัด", "อำเภอ", "เขต", "ตำบล", "แขวง"] as const;

export function normalizeText(s: string): string {
  return s
    .normalize("NFC")
    .replace(ZERO_WIDTH, "")
    .replace(/[๐-๙]/g, (c) => String(c.charCodeAt(0) - 0x0e50))
    .replace(/\s+/g, " ")
    .trim();
}

/** Key for name lookup: normalised, lower-cased, no spaces, no leading level prefix. */
export function nameKey(s: string): string {
  let k = normalizeText(s).toLowerCase().replace(/ /g, "");
  for (const p of LEVEL_PREFIXES) {
    if (k.startsWith(p) && k.length > p.length) {
      k = k.slice(p.length);
      break;
    }
  }
  return k;
}

export type Label = "subdistrict" | "district" | "province" | "moo" | "soi" | "road" | "house_no";
export interface Token {
  label: Label | null;
  text: string;
}

// Longest prefixes first so "หมู่ที่" wins over "หมู่" and "ตำบล" over "ต.".
const PREFIXES: readonly [string, Label][] = [
  ["บ้านเลขที่", "house_no"],
  ["เลขที่", "house_no"],
  ["หมู่ที่", "moo"],
  ["จังหวัด", "province"],
  ["อำเภอ", "district"],
  ["ตำบล", "subdistrict"],
  ["แขวง", "subdistrict"],
  ["ถนน", "road"],
  ["ซอย", "soi"],
  ["เขต", "district"],
  ["หมู่", "moo"],
  ["จ.", "province"],
  ["อ.", "district"],
  ["ต.", "subdistrict"],
  ["ม.", "moo"],
  ["ซ.", "soi"],
  ["ถ.", "road"],
];

const HOUSE_NO = /^\d{1,5}(\/\d+)*[ก-ฮA-Za-z]?$/;

/**
 * Insert a space before labels written without one ("ต.คลองหนึ่งอ.คลองหลวง"):
 * - dotted abbreviations (ต. อ. จ. ม. ซ. ถ.) glued to a preceding non-dot character and
 *   followed by text; dotted chains like "จ.ป.ร." are not split, and common abbreviations
 *   ending in those letters are protected: กทม., and at a word start บจ., บมจ., หจก., อบต.,
 *   อบจ., รพ.สต.;
 * - the full words อำเภอ / จังหวัด (no gazetteer name contains them). ตำบล / แขวง / เขต /
 *   ถนน / หมู่ are NOT split: real names contain them (สามตำบล, หลักเขต, หัวถนน, ม่วงหมู่).
 */
const GLUED_ABBREV = /(?<=[^\s.])(?<!กท)(?<!(?:^|[^ก-๛])(?:บ|บม|หจ|อบ|รพ\.ส))(?=[ตอจมซถ]\.[^\s.])/g;
const GLUED_WORD = /(?<=\S)(?=อำเภอ|จังหวัด)/g;
/** A 5-digit postcode glued to the previous word ("ปทุมธานี12120", "กทม.10500"); not after "/" (house numbers). */
const GLUED_POSTCODE = /(?<=[^\d\s/])(?=\d{5}(?![\d/]))/g;

function prefixOf(w: string): readonly [string, Label] | undefined {
  return w.startsWith("หมู่บ้าน") ? undefined : PREFIXES.find(([p]) => w.startsWith(p));
}

export function tokenizeAddress(s: string): Token[] {
  const words = normalizeText(s.replace(/[,;]/g, " "))
    .replace(GLUED_ABBREV, " ")
    .replace(GLUED_WORD, " ")
    .replace(GLUED_POSTCODE, " ")
    .split(" ")
    .filter((w) => w.length > 0);
  const out: Token[] = [];
  let seenLabel = false;
  for (let i = 0; i < words.length; i++) {
    const w = words[i] as string;
    const hit = prefixOf(w);
    if (hit) {
      let text = w.slice(hit[0].length);
      // A bare prefix takes the next word unless that word is itself labelled ("ต. อ.คลองหลวง").
      if (text === "" && i + 1 < words.length && !prefixOf(words[i + 1] as string)) text = words[++i] as string;
      if (text === "") continue;
      out.push({ label: hit[1], text });
      seenLabel = true;
    } else if (!seenLabel && out.length === 0 && HOUSE_NO.test(w) && !/^\d{5}$/.test(w)) {
      out.push({ label: "house_no", text: w });
    } else {
      out.push({ label: null, text: w });
    }
  }
  return out;
}

const BANGKOK = "กรุงเทพมหานคร";
const BANGKOK_ALIASES = new Set(["กทม", "กรุงเทพ", "กรุงเทพมหานคร", "bangkok"]);

export function canonicalProvinceAlias(s: string): string | null {
  const k = normalizeText(s).toLowerCase().replace(/[ .ฯ]/g, "");
  return BANGKOK_ALIASES.has(k) ? BANGKOK : null;
}
