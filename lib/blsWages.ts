// lib/blsWages.ts
//
// Official US wage data for the role pages (/salary-guide/[role]).
//
// Source: US Bureau of Labor Statistics, Occupational Employment and Wage
// Statistics (OEWS). The figures are a snapshot in lib/data/bls-wages.json,
// written by scripts/bls-wages-snapshot.mjs from the tables the Dashboard
// loads each year. Re-run that script after each yearly release.
//
// BLS publishes by occupation (SOC code), not by job title. Each role maps to
// the occupation BLS would count it under. Where the role is narrower than the
// occupation (an iOS developer is counted as a Software Developer) the page
// says so, so nobody reads an occupation-wide figure as a title-specific one.
//
// Server only: the JSON is ~60 KB and must not reach a client bundle.
import "server-only";
import data from "@/lib/data/bls-wages.json";

export interface WageRow {
  employment: number | null;
  p10: number | null;
  p25: number | null;
  p50: number;
  p75: number | null;
  p90: number | null;
  /** Bit set per percentile (0 = p10 .. 4 = p90) when BLS top-coded the cell. */
  capped: number;
}
export interface AreaWage extends WageRow { area: string }
export interface Occupation {
  title: string;
  national: WageRow;
  metros: AreaWage[];
  states: AreaWage[];
}

interface RoleSoc {
  soc: string;
  /** True when the BLS occupation is the role itself, not a wider group. */
  exact: boolean;
}

export const ROLE_SOC: Record<string, RoleSoc> = {
  "software-engineer":            { soc: "15-1252", exact: true },
  "frontend-developer":           { soc: "15-1254", exact: false },
  "backend-developer":            { soc: "15-1252", exact: false },
  "full-stack-developer":         { soc: "15-1252", exact: false },
  "ios-developer":                { soc: "15-1252", exact: false },
  "android-developer":            { soc: "15-1252", exact: false },
  "machine-learning-engineer":    { soc: "15-2051", exact: false },
  "devops-engineer":              { soc: "15-1244", exact: false },
  "cloud-engineer":               { soc: "15-1241", exact: false },
  "site-reliability-engineer":    { soc: "15-1244", exact: false },
  "cybersecurity-analyst":        { soc: "15-1212", exact: true },
  "data-engineer":                { soc: "15-1243", exact: false },
  "data-scientist":               { soc: "15-2051", exact: true },
  "data-analyst":                 { soc: "15-2051", exact: false },
  "product-manager":              { soc: "11-3021", exact: false },
  "ux-designer":                  { soc: "15-1255", exact: false },
  "technical-program-manager":    { soc: "11-3021", exact: false },
  "solutions-architect":          { soc: "15-1241", exact: false },
  "it-manager":                   { soc: "11-3021", exact: true },
  "business-analyst":             { soc: "15-1211", exact: false },
  "project-manager":              { soc: "13-1082", exact: true },
  "operations-manager":           { soc: "11-1021", exact: true },
  "supply-chain-analyst":         { soc: "13-1081", exact: false },
  "management-consultant":        { soc: "13-1111", exact: true },
  "financial-analyst":            { soc: "13-2051", exact: true },
  "investment-banker":            { soc: "13-2051", exact: false },
  "accounting-manager":           { soc: "11-3031", exact: false },
  "fp-and-a-analyst":             { soc: "13-2051", exact: false },
  "marketing-manager":            { soc: "11-2021", exact: true },
  "digital-marketing-specialist": { soc: "13-1161", exact: true },
  "sales-manager":                { soc: "11-2022", exact: true },
  "account-executive":            { soc: "41-4011", exact: false },
  "growth-hacker":                { soc: "13-1161", exact: false },
  "brand-manager":                { soc: "11-2021", exact: false },
  "hr-manager":                   { soc: "11-3121", exact: true },
  "recruiter":                    { soc: "13-1071", exact: false },
  "talent-acquisition-specialist":{ soc: "13-1071", exact: false },
  "healthcare-administrator":     { soc: "11-9111", exact: true },
  "clinical-data-analyst":        { soc: "29-9021", exact: false },
  "paralegal":                    { soc: "23-2011", exact: true },
  "compliance-analyst":           { soc: "13-1041", exact: true },
};

export const BLS_YEAR: number = data.year;
/** Where BLS publishes the tables these figures come from. */
export const BLS_SOURCE_URL: string = data.sourceUrl;
/** BLS shows wages at or above this as "at least" this amount. */
export const BLS_TOP_CODE: number = data.topCode;

export interface RoleWages extends RoleSoc {
  occupation: Occupation;
  /** bls.gov page for this occupation's national figures. */
  occupationUrl: string;
}

export function getRoleWages(role: string): RoleWages | null {
  const m = ROLE_SOC[role];
  if (!m) return null;
  const occupation = (data.occupations as Record<string, Occupation>)[m.soc];
  if (!occupation) return null;
  return {
    ...m,
    occupation,
    occupationUrl: `https://www.bls.gov/oes/current/oes${m.soc.replace("-", "")}.htm`,
  };
}

const PCT_BIT = { p10: 0, p25: 1, p50: 2, p75: 3, p90: 4 } as const;

/** "$120,230", or "$239,200+" for a top-coded cell, or "Not published". */
export function wage(row: WageRow, key: keyof typeof PCT_BIT): string {
  const v = row[key];
  if (v == null) return "Not published";
  const s = `$${v.toLocaleString("en-US")}`;
  return row.capped & (1 << PCT_BIT[key]) ? `${s}+` : s;
}

/** "262,440", or "Not published". */
export function jobs(n: number | null): string {
  return n == null ? "Not published" : n.toLocaleString("en-US");
}
