/* eslint-disable @typescript-eslint/no-require-imports -- Executable network-boundary regression harness. */
const assert = require("node:assert/strict");
const path = require("node:path");
const createLoader = require("../autism-test/test/test-loader.cjs");

const store = new Map([["rv_analytics_consent_v1", "granted"]]);
const storage = {
  getItem: key => store.get(key) ?? null,
  setItem: (key, value) => store.set(key, value),
  removeItem: key => store.delete(key),
  get length() { return store.size; },
  key: index => [...store.keys()][index],
};
global.localStorage = storage;
global.document = { cookie: "", referrer: "https://checkout.stripe.com/session/private", title: "private title" };
global.window = {
  localStorage: storage, sessionStorage: storage, dispatchEvent: () => true,
  location: new URL("https://www.relationsvarning.se/?utm_source=tiktok&utm_medium=organic_social&utm_campaign=SECRET&session_id=SECRET"),
  dataLayer: [],
};
const load = id => createLoader({ "./config": { GA_MEASUREMENT_ID: id } })(path.join(__dirname, "analytics.ts"));

process.env.NEXT_PUBLIC_RV_SCOPED_GA4_TAG_ID = "G-OLD123";
const legacy = load("G-OLD123");
legacy.initializeAnalytics();
legacy.setConsent("granted");
legacy.pageView("/");
assert.deepEqual(window.dataLayer, [], "the tag connected to Google Ads cannot be selected");

delete storage.getItem;
storage.getItem = key => store.get(key) ?? null;
store.delete("rv_analytics_consent_v2");
process.env.NEXT_PUBLIC_RV_SCOPED_GA4_TAG_ID = "G-SAFE123";
const analytics = load("G-OLD123");
analytics.initializeAnalytics();
assert.equal(analytics.statisticsPreference(), "unknown", "old consent cannot activate the new purpose");
assert.deepEqual(window.dataLayer, []);
analytics.setConsent("granted");
analytics.initializeAnalytics();
analytics.pageView("/");
analytics.pageView("/");
const messages = window.dataLayer.map(entry => Array.from(entry));
assert.equal(messages.filter(entry => entry[0] === "event").length, 1);
assert.deepEqual(messages.at(-1), ["event", "page_view", {
  page_path: "/",
  page_location: "https://www.relationsvarning.se/?utm_source=tiktok&utm_medium=organic_social",
  page_title: "Relationsvarning",
  page_referrer: "",
  ignore_referrer: true,
  send_to: "G-SAFE123",
}]);
assert.equal(analytics.trackEvent("quickcheck_result_view", { dominant_dimension: "PRIVATE" }), false);
assert.equal(analytics.trackEvent("purchase", { item_id: "autism_test" }), false);

window.location = new URL("https://www.relationsvarning.se/adhd-test/test?ad_id=SECRET");
analytics.initializeAnalytics();
const count = window.dataLayer.length;
assert.equal(window["ga-disable-G-SAFE123"], true);
assert.equal(analytics.trackEvent("page_view"), false);
assert.equal(analytics.consent(), "denied");
analytics.setConsent("denied");
assert.equal(window.dataLayer.length, count);
assert(!JSON.stringify(messages).includes("SECRET"));
assert(!JSON.stringify(messages).includes("stripe.com/session"));
console.log("PASS: explicit tag and consent, Stripe referral ignored, only generic page views, no sensitive events or purchase data.");
