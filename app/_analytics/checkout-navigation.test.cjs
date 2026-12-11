/* eslint-disable @typescript-eslint/no-require-imports -- executable checkout-flow guard. */
const assert = require("node:assert/strict");
const path = require("node:path");
const load = require("../autism-test/test/test-loader.cjs");
const metrics = [];
let consent = "granted";
let pageshow;
global.window = { addEventListener(name, callback) { if (name === "pageshow") pageshow = callback; } };
const tracking = load({
  "./analytics": { productStatisticsPreference: () => consent },
  "./firstParty": { isProductMetricFor: () => true,
    sendProductMetric(product, event) { metrics.push({ product, event }); return new Promise(() => {}); } },
})(path.join(__dirname, "testEvents.ts"));
let navigations = 0;
const navigate = () => { navigations += 1; };
tracking.checkoutEvent("adhd_test", navigate);
assert.equal(navigations, 1, "checkout navigation does not wait for the pending request");
tracking.checkoutEvent("adhd_test", navigate);
assert.equal(navigations, 1);
assert.deepEqual(metrics, [{ product: "adhd_test", event: "test_checkout" }], "checkout cannot create an offer impression");
pageshow();
consent = "denied";
tracking.checkoutEvent("adhd_test", navigate);
assert.equal(navigations, 2, "returning from checkout remains usable after opting out");
assert.equal(metrics.length, 1);
