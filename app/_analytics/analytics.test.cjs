/* eslint-disable @typescript-eslint/no-require-imports -- executable consent regression guard. */
const assert = require("node:assert/strict");
const path = require("node:path");
const load = require("../autism-test/test/test-loader.cjs");
const state = new Map([
  ["rv_internal_analytics_consent_v3", "granted"],
  ["rv_internal_test_statistics_v1", "denied"],
  ["rv_analytics_attempt_v1:adhd_test", "obsolete"],
]);
const storage = {
  getItem: key => state.get(key) ?? null,
  setItem: (key, value) => state.set(key, value),
  removeItem: key => state.delete(key),
  get length() { return state.size; },
  key: index => [...state.keys()][index],
};
process.env.NEXT_PUBLIC_RV_FIRST_PARTY_ANALYTICS = "1";
process.env.NEXT_PUBLIC_RV_SCOPED_GA4_TAG_ID = "G-LEGACY123";
global.localStorage = storage;
global.document = { cookie: "", referrer: "" };
global.window = { localStorage: storage, sessionStorage: storage, dispatchEvent() {},
  location: new URL("https://www.relationsvarning.se/"), dataLayer: [] };
const sent = [];
global.fetch = (url, options) => {
  sent.push({ url, options });
  return Promise.resolve(new Response(null, { status: 204 }));
};
const analytics = load()(path.join(__dirname, "analytics.ts"));
assert.equal(analytics.statisticsPreference(), "unknown");
assert.equal(analytics.productStatisticsPreference(), "denied");
analytics.pageView("/");
assert.equal(sent.length, 0);
analytics.setConsent("granted");
analytics.pageView("/");
analytics.pageView("/");
assert.equal(sent.length, 1, "duplicate SPA notifications do not add a page view");
assert.equal(analytics.productStatisticsPreference(), "denied", "site opt-in cannot grant product statistics");
analytics.pageView("/adhd-test");
analytics.pageView("/adhd-test/test");
analytics.pageView("/mina-sidor/analyser/private-id");
analytics.pageView("/adhd-test");
assert.equal(sent.length, 3, "private paths are omitted and a real SPA return counts again");
assert(sent.every(entry => entry.url === "/api/intern-statistik" && entry.options.credentials === "omit"
  && entry.options.referrerPolicy === "no-referrer"));
assert(sent.every(entry => JSON.stringify(entry.options).includes("site_view") && !JSON.stringify(entry.options).includes("adhd")));
analytics.setProductStatisticsConsent("granted");
analytics.setConsent("denied");
analytics.pageView("/bocker");
assert.equal(sent.length, 3);
assert.equal(analytics.productStatisticsPreference(), "granted", "the separate product choice is still explicit");
analytics.setProductStatisticsConsent("denied");
assert.equal(analytics.productStatisticsPreference(), "denied");
assert.equal(state.has("rv_analytics_attempt_v1:adhd_test"), false);
assert.equal(state.has("rv_internal_tab_v4"), false);
assert.equal(analytics.trackEvent("purchase", { product_id: "adhd_test" }), false);
assert.deepEqual(window.dataLayer, []);
