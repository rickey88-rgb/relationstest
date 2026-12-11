/* eslint-disable @typescript-eslint/no-require-imports -- executable private-route test. */
const assert = require("node:assert/strict");
const path = require("node:path");
const load = require("../autism-test/test/test-loader.cjs");
process.env.NEXT_PUBLIC_RV_FIRST_PARTY_ANALYTICS = "1";
const { isPublicStatisticsPath, landingProduct } = load()(path.join(__dirname, "firstParty.ts"));
for (const url of ["/mina-sidor/analyser/private-purchase", "/logga-in", "/audhd-bok/tack/klart", "/kontrollcenter",
  "/no/audhd-test/test", "/test", "/persona-v61", "/uppdrag-granskning-adhd"]) {
  assert.equal(isPublicStatisticsPath(url), false, url);
}
assert.equal(landingProduct("/mina-sidor/analyser/private-purchase"), undefined);
assert.equal(landingProduct("/autism-test"), "autism_test");
assert.equal(isPublicStatisticsPath("/autism-test"), true);
