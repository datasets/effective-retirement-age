// Computes every number quoted on the page: node scripts/facts.mjs
import { readFileSync } from "node:fs";
const load = (f) => { const [h, ...r] = readFileSync(new URL(`../data/${f}`, import.meta.url), "utf8").trim().split("\n").map((l) => l.replace(/".*"$/, "note").split(",")); return r.map((x) => Object.fromEntries(h.map((k, i) => [k, x[i]]))); };
const n = (v) => (v === "" ? null : Number(v)), M = "exit_age_men", W = "exit_age_women";
const c = load("retirement-age-by-country.csv"), a = load("retirement-age-averages.csv").filter((r) => r.group_code === "OECD_REP");
const at = (code, y, k) => { const r = c.find((x) => x.country_code === code && +x.year === y); return r ? n(r[k]) : null; };
const last = Math.max(...a.map((r) => +r.year));
const oecd = [...new Set(c.filter((r) => r.oecd_member === "true").map((r) => r.country_code))];
const mean = (l) => (l.reduce((x, y) => x + y, 0) / l.length).toFixed(3);
for (const k of [M, W]) {
  const o = (y) => n(a.find((r) => +r.year === y)[k]), low = Math.min(...a.map((r) => n(r[k])));
  console.log(`\n${k}: OECD 1970 ${o(1970)}, 2000 ${o(2000)}, ${last} ${o(last)}; low ${low} in ${a.filter((r) => n(r[k]) === low).map((r) => r.year)}; falls since 2000: ${a.filter((r) => +r.year > 2000 && n(r[k]) < o(+r.year - 1)).map((r) => r.year)}`);
  const fixed = oecd.filter((x) => at(x, 1970, k) !== null);
  console.log(`  same ${fixed.length} countries: 1970 ${mean(fixed.map((x) => at(x, 1970, k)))}, 2000 ${mean(fixed.map((x) => at(x, 2000, k)))}, ${last} ${mean(fixed.map((x) => at(x, last, k)))}`);
  console.log(`  later than in 1970: ${fixed.filter((x) => at(x, last, k) > at(x, 1970, k))}`);
  console.log(`  not later than in 2000: ${oecd.filter((x) => at(x, 2000, k) !== null && at(x, last, k) <= at(x, 2000, k))} of ${oecd.filter((x) => at(x, 2000, k) !== null).length}`);
  const s = [...oecd].sort((x, y) => at(y, last, k) - at(x, last, k)); console.log(`  ${last}: ${s.map((x) => `${x} ${at(x, last, k)}`).join(", ")}`);
}
console.log(`\nwomen later than men in ${last}: ${oecd.filter((x) => at(x, last, W) > at(x, last, M))}; in 2000: ${oecd.filter((x) => at(x, 2000, W) > at(x, 2000, M) && at(x, 2000, W))}`);
console.log(`gap men-women, widest: ${[...oecd].sort((x, y) => at(y, last, M) - at(y, last, W) - at(x, last, M) + at(x, last, W)).slice(0, 3).map((x) => `${x} ${(at(x, last, M) - at(x, last, W)).toFixed(1)}`)}`);
for (const x of ["USA", "FRA"]) { const r = c.filter((q) => q.country_code === x), low = Math.min(...r.map((q) => +q[M])); console.log(`${x} men 1970 ${at(x, 1970, M)}, 2000 ${at(x, 2000, M)}, 2023 ${at(x, 2023, M)}, ${last} ${at(x, last, M)}; low ${low} in ${r.filter((q) => +q[M] === low).map((q) => q.year)}`); }
console.log("US minus France, men:", c.filter((q) => q.country_code === "USA").map((q) => `${q.year} ${(at("USA", +q.year, M) - at("FRA", +q.year, M)).toFixed(1)}`).join(", "));
console.log(`largest one-year changes, men, US: ${c.filter((q) => q.country_code === "USA" && +q.year > 1970).map((q) => [(at("USA", +q.year, M) - at("USA", +q.year - 1, M)).toFixed(1), q.year]).sort((x, y) => Math.abs(y[0]) - Math.abs(x[0])).slice(0, 3).join(" ; ")}`);
