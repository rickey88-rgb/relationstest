/* eslint-disable @typescript-eslint/no-require-imports -- Executable browser-flow regression harness. */
const assert = require("node:assert/strict");
const path = require("node:path");
const createLoader = require("../autism-test/test/test-loader.cjs");

const stored = new Map();
const storage = {
  getItem: key => stored.get(key) ?? null,
  setItem: (key, value) => stored.set(key, String(value)),
  removeItem: key => stored.delete(key),
  get length() { return stored.size; },
  key: index => [...stored.keys()][index] ?? null,
};
const timers = [];
global.localStorage = storage;
global.document = { cookie: "", referrer: "", title: "Test" };
global.window = {
  localStorage: storage,
  sessionStorage: storage,
  location: { href: "https://www.relationsvarning.se/adhd-test/test", origin: "https://www.relationsvarning.se", hostname: "www.relationsvarning.se" },
  dataLayer: [],
  setTimeout: (callback, delay) => { const timer = { callback, delay }; timers.push(timer); return timer; },
  dispatchEvent: () => true,
};

const analytics = createLoader({ "./config": { GA_MEASUREMENT_ID: "G-TEST" } })(path.join(__dirname, "analytics.ts"));
const params = { test_id: "adhd_test", test_name: "ADHD-test för vuxna", attempt_id: "attempt-1", value: 39, currency: "SEK", items: [{ item_id: "adhd_test", item_name: "ADHD-test för vuxna", price: 39, quantity: 1 }] };

analytics.setConsent("granted");
analytics.initializeAnalytics();
let navigations = 0;
assert.equal(analytics.trackEventBeforeNavigation("begin_checkout", params, () => { navigations += 1; }), false);
assert.equal(navigations, 1, "checkout proceeds immediately without external tracking");
assert.equal(timers.length, 0);

let dispatched = 0;
let checkoutNavigations = 0;
const checkoutEvents = createLoader({
  "./analytics": {
    ATTEMPT_PREFIX: "attempt:",
    consent: () => "granted",
    productStatisticsPreference: () => "denied",
    trackEvent: () => true,
    trackEventBeforeNavigation: (_name, _params, finish) => { dispatched += 1; finish(); return true; },
  },
  "./config": {
    ANALYTICS_RELEASE_ID: "test-release",
    testConfig: { adhd_test: { name: "ADHD-test för vuxna", price: 39, currency: "SEK" } },
  },
})(path.join(__dirname, "testEvents.ts"));
checkoutEvents.clearAttemptMemory();
checkoutEvents.checkoutEvent("adhd_test", () => { checkoutNavigations += 1; });
checkoutEvents.checkoutEvent("adhd_test", () => { checkoutNavigations += 1; });
assert.equal(dispatched, 1, "rapid repeat clicks dispatch one begin_checkout event");
assert.equal(checkoutNavigations, 1, "rapid repeat clicks navigate once");

console.log("PASS: checkout navigation proceeds without waiting for analytics, and ignores rapid duplicate clicks.");
