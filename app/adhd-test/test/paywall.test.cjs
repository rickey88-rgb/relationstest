/* eslint-disable @typescript-eslint/no-require-imports -- source-level result and checkout guard. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const page = fs.readFileSync(path.join(__dirname, "page.tsx"), "utf8");
const components = fs.readFileSync(path.join(__dirname, "../../_components/NpfResult.tsx"), "utf8");
const report = fs.readFileSync(path.join(__dirname, "AdhdReport.tsx"), "utf8");
const start = page.indexOf("<NpfResult heading=");
const end = page.indexOf("</NpfResult>", start);
const offer = page.indexOf("<NpfPremiumOffer", end);
assert(start >= 0 && end > start && offer > end, "The free result precedes the offer.");
const result = page.slice(start, end);
for (const field of ["result.symptomIndex", "result.level", "symptomAreas.map", "result.scores.impact", "freeResult?.sentences"]) {
  assert(result.includes(field), field + " belongs in the free result.");
}
assert(!result.includes("result.profileType"));
assert(!result.includes("checkout"));
assert(page.includes('price={`${PRICE_SEK} kr inkl. moms`}'));
assert(page.includes(": <AdhdReport result={result}"));
assert(report.includes("<NpfEverydayStrategies"));
assert(components.includes("Självtestet är inte diagnostiskt."));
