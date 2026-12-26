#!/usr/bin/env node
// Fetches the OECD's effective labour market exit age and writes data/*.csv.
//   node scripts/build.mjs             fetch, then build
//   node scripts/build.mjs --offline   build from archive/ only
//
// Source: OECD, Pensions at a Glance database, measure ELMEA (dataflow OECD.ELS.SPD:DSD_PAG@DF_PAG)
//         https://data-explorer.oecd.org/vis?df[ds]=dsDisseminateFinalDMZ&df[id]=DSD_PAG@DF_PAG&df[ag]=OECD.ELS.SPD
// Retrieved: 2026-12-26
// Terms: "OECD data and the API service are offered subject to your acceptance of OECD Terms and Conditions."
//        https://www.oecd.org/en/about/terms-conditions.html (see archive/TERMS.md)
import { execFileSync } from "node:child_process";
import { readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const RAW = join(ROOT, "archive/oecd-elmea.csv");
const URL_ = "https://sdmx.oecd.org/public/rest/data/OECD.ELS.SPD,DSD_PAG@DF_PAG,/..ELMEA.....?dimensionAtObservation=AllDimensions";
const HEADER = "DATAFLOW,REF_AREA,FREQ,MEASURE,UNIT_MEASURE,SEX,AGE,OPTIONALITY,TIME_PERIOD,OBS_VALUE,OBS_STATUS,UNIT_MULT,DECIMALS";

const MEMBERS = {
  AUS: "Australia", AUT: "Austria", BEL: "Belgium", CAN: "Canada", CHL: "Chile", COL: "Colombia", CRI: "Costa Rica", CZE: "Czechia", DNK: "Denmark",
  EST: "Estonia", FIN: "Finland", FRA: "France", DEU: "Germany", GRC: "Greece", HUN: "Hungary", ISL: "Iceland", IRL: "Ireland", ISR: "Israel", ITA: "Italy",
  JPN: "Japan", KOR: "South Korea", LVA: "Latvia", LTU: "Lithuania", LUX: "Luxembourg", MEX: "Mexico", NLD: "Netherlands", NZL: "New Zealand", NOR: "Norway",
  POL: "Poland", PRT: "Portugal", SVK: "Slovakia", SVN: "Slovenia", ESP: "Spain", SWE: "Sweden", CHE: "Switzerland", TUR: "Turkey", GBR: "United Kingdom", USA: "United States",
};
const OTHERS = {
  ARG: "Argentina", BRA: "Brazil", BGR: "Bulgaria", CHN: "China", HRV: "Croatia", CYP: "Cyprus", IND: "India", IDN: "Indonesia", MLT: "Malta",
  ROU: "Romania", RUS: "Russia", SAU: "Saudi Arabia", ZAF: "South Africa",
};
const GROUPS = { OECD_REP: "OECD average", EU27: "European Union (27 countries)", EU28: "European Union (28 countries)" };
const G7 = ["CAN", "FRA", "DEU", "ITA", "JPN", "GBR", "USA"];
const JUMP = 5; // years; a bigger change from one year to the next is flagged in `note`

function stop(m) { throw new Error(m); }
const sleep = (s) => execFileSync("sleep", [String(s)]);

function fetchRaw() {
  const tmp = `${RAW}.tmp`;
  for (let i = 1; i <= 8; i++) {
    let code = "000";
    try {
      code = execFileSync("curl", ["-sS", "--max-time", "120", "-A", "DataHub (datahub.io)", "-H", "Accept: application/vnd.sdmx.data+csv; charset=utf-8", "-o", tmp, "-w", "%{http_code}", URL_], { encoding: "utf8" });
    } catch { /* network error: retry */ }
    if (code === "200") {
      if (!readFileSync(tmp, "utf8").startsWith(HEADER)) stop("the OECD's answer is not the CSV we expect");
      renameSync(tmp, RAW);
      return;
    }
    rmSync(tmp, { force: true });
    console.error(`try ${i}: HTTP ${code}`);
    if (!["000", "429", "500", "502", "503", "504"].includes(code)) stop(`the OECD answered ${code}`);
    if (i < 8) sleep(15 * i);
  }
  stop("the OECD did not answer after 8 tries");
}

if (!process.argv.includes("--offline")) fetchRaw();

// Read. The source file has no quoted fields; a quote would mean the format changed.
const text = readFileSync(RAW, "utf8").replace(/^\uFEFF/, "").replace(/\r/g, "");
if (text.includes('"')) stop("quoted fields in the source: the parser needs changing");
const lines = text.trim().split("\n");
if (lines[0] !== HEADER) stop(`unexpected header: ${lines[0]}`);
const cols = HEADER.split(",");
const FIXED = { FREQ: "A", MEASURE: "ELMEA", UNIT_MEASURE: "Y", AGE: "_Z", OPTIONALITY: "_Z", OBS_STATUS: "A", UNIT_MULT: "0" };
const values = new Map(); // "AUS|1970" -> { M, F }
for (const line of lines.slice(1)) {
  const cells = line.split(",");
  if (cells.length !== cols.length) stop(`wrong number of cells: ${line}`);
  const r = Object.fromEntries(cols.map((c, i) => [c, cells[i]]));
  for (const [k, v] of Object.entries(FIXED)) if (r[k] !== v) stop(`${k} is ${r[k]}, expected ${v}: ${line}`);
  if (!(r.REF_AREA in MEMBERS || r.REF_AREA in OTHERS || r.REF_AREA in GROUPS)) stop(`unknown place ${r.REF_AREA}`);
  if (!/^(19|20)\d\d$/.test(r.TIME_PERIOD)) stop(`bad year: ${line}`);
  if (r.SEX !== "M" && r.SEX !== "F") stop(`unknown sex: ${line}`);
  if (r.OBS_VALUE === "") continue;
  if (!/^\d+(\.\d+)?$/.test(r.OBS_VALUE)) stop(`not a number: ${line}`);
  const v = Number(r.OBS_VALUE);
  if (v !== 0 && (v < 45 || v > 85)) stop(`implausible age: ${line}`);
  const key = `${r.REF_AREA}|${r.TIME_PERIOD}`;
  const cell = values.get(key) ?? {};
  if (r.SEX in cell) stop(`duplicate: ${line}`);
  cell[r.SEX] = r.OBS_VALUE;
  values.set(key, cell);
}
for (const c of [...Object.keys(MEMBERS), ...Object.keys(OTHERS), "OECD_REP", "EU27"]) if (![...values.keys()].some((k) => k.startsWith(`${c}|`))) stop(`${c} is missing`);

// A year counts once at least 30 of the 38 members have both figures; later, unfinished years are left out.
const years = [...new Set([...values.keys()].map((k) => Number(k.split("|")[1])))].sort((a, b) => a - b);
const get = (c, y, s) => values.get(`${c}|${y}`)?.[s] ?? "";
const latest = Math.max(...years.filter((y) => Object.keys(MEMBERS).filter((c) => get(c, y, "M") && get(c, y, "F")).length >= 30));
const kept = years.filter((y) => y <= latest);

const byCountry = [], averages = [];
for (const [code, country] of Object.entries({ ...MEMBERS, ...OTHERS }).sort((a, b) => (a[1] < b[1] ? -1 : 1))) {
  for (const y of kept) {
    if (!values.has(`${code}|${y}`)) continue;
    const out = [], notes = [];
    for (const [s, word] of [["M", "men"], ["F", "women"]]) {
      const v = get(code, y, s), before = get(code, y - 1, s);
      if (v !== "" && Number(v) === 0) { notes.push(`${word}: left empty because the source gives 0`); out.push(""); continue; }
      if (v !== "" && before !== "" && Number(before) !== 0 && Math.abs(Number(v) - Number(before)) >= JUMP - 1e-9) {
        const d = Number(v) - Number(before);
        notes.push(`${word}: ${d > 0 ? "up" : "down"} ${Math.abs(d).toFixed(1)} years in one year; treat with care`);
      }
      out.push(v);
    }
    byCountry.push([code, country, y, ...out, code in MEMBERS, notes.join("; ")]);
  }
}
for (const [code, group] of Object.entries(GROUPS)) for (const y of kept) {
  if (!values.has(`${code}|${y}`)) continue;
  const m = get(code, y, "M"), f = get(code, y, "F");
  if (m === "0" || f === "0") stop(`zero in ${code} ${y}`);
  averages.push([code, group, y, m, f]);
}

// For the ranking chart: the five highest and five lowest OECD members for men (ties included), the G7 and the OECD average.
const ranked = Object.keys(MEMBERS).filter((c) => get(c, latest, "M") && get(c, latest, "F"))
  .sort((a, b) => get(b, latest, "M") - get(a, latest, "M") || (MEMBERS[a] < MEMBERS[b] ? -1 : 1));
const men = (c) => Number(get(c, latest, "M")), top = men(ranked[4]), bottom = men(ranked.at(-5));
const chosen = ranked.filter((c) => men(c) >= top || men(c) <= bottom || G7.includes(c));
const selected = [...chosen.map((c) => [MEMBERS[c], latest, get(c, latest, "M"), get(c, latest, "F")]), ["OECD average", latest, get("OECD_REP", latest, "M"), get("OECD_REP", latest, "F")]]
  .sort((a, b) => b[2] - a[2]);

const cell = (v) => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
const write = (f, head, rows) => writeFileSync(join(ROOT, "data", f), [head, ...rows].map((r) => r.map(cell).join(",")).join("\n") + "\n");
write("retirement-age-by-country.csv", ["country_code", "country", "year", "exit_age_men", "exit_age_women", "oecd_member", "note"], byCountry);
write("retirement-age-averages.csv", ["group_code", "group", "year", "exit_age_men", "exit_age_women"], averages);
write("retirement-age-latest-selected.csv", ["country", "year", "exit_age_men", "exit_age_women"], selected);
console.log(`${byCountry.length} country rows, ${averages.length} average rows, ${selected.length} selected, to ${latest}`);
