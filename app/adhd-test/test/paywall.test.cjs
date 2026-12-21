/* eslint-disable @typescript-eslint/no-require-imports -- source-level result and checkout guard. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const page = fs.readFileSync(path.join(__dirname, "../../npf-profil/NpfTest.tsx"), "utf8");
const components = fs.readFileSync(path.join(__dirname, "../../npf-profil/customer.tsx"), "utf8");
const start = page.indexOf("<NpfFreeSummary");
const offer = page.indexOf("<NpfProfileOffer", start);
assert(start >= 0 && offer > start, "The free result precedes the offer.");
const free = components.slice(components.indexOf("export function NpfFreeSummary"), components.indexOf("export function NpfProfileOffer"));
assert.match(free, /Övergripande svarsmönster/);
assert.doesNotMatch(free, /axes|dimensions|neurokarta|strategi|\/ 100/);
assert.match(page, /presentation\.product === product/);
assert.doesNotMatch(page, /setReport\(saved|setReport\(.*paid|calculate\(answers\)/);
assert.match(components, /Engångsbetalning · Ingen prenumeration/);
