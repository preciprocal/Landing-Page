// scripts/bls-wages-snapshot.mjs
//
// Writes lib/data/bls-wages.json: BLS OEWS wage percentiles for the occupation
// behind each role page (/salary-guide/[role]), nationally and for the metro
// areas with the most jobs in that occupation.
//
// Source: US Bureau of Labor Statistics, Occupational Employment and Wage
// Statistics (https://www.bls.gov/oes/), loaded into Supabase by the Dashboard
// repo (scripts/salary/ingest.mjs, tables salary_*). This script only reads.
//
// Run after each yearly OEWS load (released around April):
//   node --env-file=.env.local scripts/bls-wages-snapshot.mjs
import { writeFileSync, mkdirSync } from "node:fs";

const U = process.env.SUPABASE_URL, K = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!U || !K) { console.error("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required"); process.exit(1); }
const H = { apikey: K, Authorization: `Bearer ${K}` };
const get = async (q) => { const r = await fetch(`${U}/rest/v1/${q}`, { headers: H }); if (!r.ok) throw new Error(`${q}: ${r.status} ${await r.text()}`); return r.json(); };

// The SOC codes the role pages use. Must match lib/blsWages.ts ROLE_SOC.
const SOCS = ["15-1252","15-1254","15-2051","15-1244","15-1241","15-1212","15-1243","11-3021","15-1255","15-1211","13-1082","11-1021","13-1081","13-1111","13-2051","11-3031","11-2021","13-1161","11-2022","41-4011","11-3121","13-1071","11-9111","29-9021","23-2011","13-1041"];

const [ds] = await get("salary_datasets?select=year,source_url,top_code&is_current=eq.true");
const areas = Object.fromEntries((await get("salary_areas?select=code,kind,name,state&limit=1000")).map((a) => [a.code, a]));
const occs = Object.fromEntries((await get(`salary_occupations?select=code,title&code=in.(${SOCS.join(",")})`)).map((o) => [o.code, o.title]));

const out = { year: ds.year, sourceUrl: ds.source_url, topCode: ds.top_code, occupations: {} };
for (const soc of SOCS) {
  if (!occs[soc]) throw new Error(`SOC ${soc} not in salary_occupations`);
  const rows = await get(`salary_wages?select=area_code,employment,p10,p25,p50,p75,p90,capped&occ_code=eq.${soc}&limit=1000`);
  const pick = (r) => ({ employment: r.employment, p10: r.p10, p25: r.p25, p50: r.p50, p75: r.p75, p90: r.p90, capped: r.capped });
  const nat = rows.find((r) => r.area_code === "0000000");
  if (!nat) throw new Error(`no national row for ${soc}`);
  const metros = rows
    .filter((r) => areas[r.area_code]?.kind === "metro" && r.employment)
    .sort((a, b) => b.employment - a.employment)
    .slice(0, 10)
    .map((r) => ({ area: areas[r.area_code].name, ...pick(r) }));
  const states = rows
    .filter((r) => areas[r.area_code]?.kind === "state" && r.employment)
    .sort((a, b) => b.employment - a.employment)
    .slice(0, 5)
    .map((r) => ({ area: areas[r.area_code].name, ...pick(r) }));
  out.occupations[soc] = { title: occs[soc], national: pick(nat), metros, states };
  console.log(soc, occs[soc], nat.p50, metros.length);
}
mkdirSync("lib/data", { recursive: true });
writeFileSync("lib/data/bls-wages.json", JSON.stringify(out, null, 1) + "\n");
console.log("wrote lib/data/bls-wages.json");
