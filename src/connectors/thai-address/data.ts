import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { ThaiMcpError } from "../../core/errors.js";
import { nameKey } from "./normalize.js";

export interface Area {
  code: string;
  name_th: string;
  name_en: string;
}
export interface Subdistrict extends Area {
  postcodes: readonly string[];
}
export interface AddressDb {
  meta: { source: string; version: string; license: string; built: string; no_postcode_count: number };
  provinces: ReadonlyMap<string, Area>;
  districts: ReadonlyMap<string, Area>;
  subdistricts: ReadonlyMap<string, Subdistrict>;
  provinceByName: ReadonlyMap<string, string[]>;
  districtByName: ReadonlyMap<string, string[]>;
  subdistrictByName: ReadonlyMap<string, string[]>;
  byPostcode: ReadonlyMap<string, string[]>;
}

const unavailable = () =>
  new ThaiMcpError("DATA_UNAVAILABLE", "ไม่พบข้อมูลที่อยู่", "Address data is unavailable");

let db: AddressDb | undefined;

export function isAddressDbLoaded(): boolean {
  return db !== undefined;
}

type Row = [string, string, string];
const isRow = (r: unknown): r is Row =>
  Array.isArray(r) && r.length >= 3 && r.slice(0, 3).every((x) => typeof x === "string");

function push(m: Map<string, string[]>, k: string, v: string): void {
  const a = m.get(k);
  if (a) a.push(v);
  else m.set(k, [v]);
}

function parse(raw: unknown): AddressDb {
  if (typeof raw !== "object" || raw === null) throw unavailable();
  const r = raw as Record<string, unknown>;
  const m = r["meta"] as Record<string, unknown> | undefined;
  if (
    !m ||
    typeof m["source"] !== "string" ||
    typeof m["version"] !== "string" ||
    typeof m["license"] !== "string" ||
    typeof m["built"] !== "string" ||
    typeof m["no_postcode_count"] !== "number" ||
    !Array.isArray(r["p"]) ||
    !Array.isArray(r["d"]) ||
    !Array.isArray(r["s"])
  ) {
    throw unavailable();
  }
  const provinces = new Map<string, Area>();
  const districts = new Map<string, Area>();
  const subdistricts = new Map<string, Subdistrict>();
  const provinceByName = new Map<string, string[]>();
  const districtByName = new Map<string, string[]>();
  const subdistrictByName = new Map<string, string[]>();
  const byPostcode = new Map<string, string[]>();
  for (const row of r["p"] as unknown[]) {
    if (!isRow(row)) throw unavailable();
    provinces.set(row[0], { code: row[0], name_th: row[1], name_en: row[2] });
    push(provinceByName, nameKey(row[1]), row[0]);
    push(provinceByName, nameKey(row[2]), row[0]);
  }
  for (const row of r["d"] as unknown[]) {
    if (!isRow(row)) throw unavailable();
    districts.set(row[0], { code: row[0], name_th: row[1], name_en: row[2] });
    push(districtByName, nameKey(row[1]), row[0]);
    push(districtByName, nameKey(row[2]), row[0]);
  }
  for (const row of r["s"] as unknown[]) {
    const pcs = (row as unknown[] | null)?.[3];
    if (!isRow(row) || !Array.isArray(pcs) || !pcs.every((x) => typeof x === "string")) throw unavailable();
    const postcodes = pcs as string[];
    subdistricts.set(row[0], { code: row[0], name_th: row[1], name_en: row[2], postcodes });
    push(subdistrictByName, nameKey(row[1]), row[0]);
    push(subdistrictByName, nameKey(row[2]), row[0]);
    for (const pc of postcodes) push(byPostcode, pc, row[0]);
  }
  return {
    meta: {
      source: m["source"],
      version: m["version"],
      license: m["license"],
      built: m["built"],
      no_postcode_count: m["no_postcode_count"],
    },
    provinces,
    districts,
    subdistricts,
    provinceByName,
    districtByName,
    subdistrictByName,
    byPostcode,
  };
}

export function loadAddressDb(): AddressDb {
  if (db) return db;
  try {
    const raw: unknown = JSON.parse(
      gunzipSync(readFileSync(new URL("./data/address.json.gz", import.meta.url))).toString("utf8"),
    );
    db = parse(raw);
  } catch (e) {
    throw e instanceof ThaiMcpError ? e : unavailable();
  }
  return db;
}
