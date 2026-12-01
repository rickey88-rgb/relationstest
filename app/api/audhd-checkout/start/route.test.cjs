/* eslint-disable @typescript-eslint/no-require-imports -- executable server-route regression test. */
const assert = require("node:assert/strict");
const path = require("node:path");
const { NextRequest } = require("next/server");
const createLoader = require("../../../autism-test/test/test-loader.cjs");

process.env.NODE_ENV = "test";
process.env.NEXT_PUBLIC_RV_CONVERSION_PILOT = "sandbox-v1";
const attemptId = "11111111-1111-4111-8111-111111111111";
let reservation = { kind: "reserved", checkoutReferenceId: "audhd_12345678901234567890123456789012" };
let reservationSequence = null;
let created = 0, bound = null, released = null, expiredReleased = null, shouldFailCreation = false, shouldFailReserve = false, shouldFailBind = false, failureStage = null;
const load = createLoader({
  "../../../_lib/norwayLaunch.server": {
    norwegianReportForSale: () => true,
    norwayStripeEnvironment: () => ({ origin: "http://localhost:3000" }),
    norwegianReportStripe: () => ({ priceId: "price_SandboxProof" }),
  },
  "../../../_lib/audhdCheckoutAttempt.server": { AUDHD_CHECKOUT_ATTEMPT_COOKIE: "rv_audhd_checkout_attempt", hashAudhdCheckoutBrowserSecret: value => `hash:${value}` },
  "../../../_lib/audhdCheckoutAttemptsDb.server": {
    reserveAudhdCheckoutAttempt: async () => { if (shouldFailReserve) { const error = new Error("database failure"); error.code = "42P01"; throw error; } return reservationSequence ? reservationSequence.shift() : reservation; },
    bindAudhdCheckoutSession: async value => { if (shouldFailBind) throw new Error("binding failure"); bound = value; },
    releaseAudhdCheckoutReservation: async value => { released = value; },
    releaseExpiredAudhdCheckoutSession: async value => { expiredReleased = value; return true; },
  },
  "../../../_lib/audhdCheckoutStripe.server": {
    createAudhdStripeCheckout: async (reference, market) => { created += 1; if (shouldFailCreation) { const error = new Error("Stripe unavailable"); if (failureStage) error.stage = failureStage; throw error; } return { checkoutSessionId: market === "no" ? "cs_test_Proof" : "cs_live_audhd123", checkoutUrl: `https://checkout.stripe.com/${reference}` }; },
    existingAudhdStripeCheckout: async (sessionId, reference) => sessionId === "cs_live_existing" ? { kind: "open", checkoutSessionId: sessionId, checkoutUrl: `https://checkout.stripe.com/${reference}` } : sessionId === "cs_live_expired" ? { kind: "expired" } : { kind: "unavailable" },
  },
});
const route = load(path.join(__dirname, "route.ts"));

function request(body, { origin = "http://localhost:3000", cookie = "rv_audhd_checkout_attempt=abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQ", market = "sv" } = {}) {
  const headers = { origin, "content-type": "application/json" };
  if (cookie) headers.cookie = cookie;
  return new NextRequest("http://localhost:3000/api/audhd-checkout/start?market=" + market, { method: "POST", headers, body: JSON.stringify(body) });
}

(async () => {
  const logs = [];
  const originalConsoleError = console.error;
  console.error = value => logs.push(String(value));
  let response = await route.POST(request({ attemptId }, { origin: "https://evil.example" }));
  assert.equal(response.status, 404);

  response = await route.POST(request({ attemptId: "not-a-uuid" }));
  assert.equal(response.status, 404);
  response = await route.POST(request({ attemptId }, { cookie: "" }));
  assert.equal(response.status, 404);

  reservation = { kind: "invalid" };
  response = await route.POST(request({ attemptId }));
  assert.equal(response.status, 404, "expired, forged, or another browser's attempt is indistinguishable");

  reservation = { kind: "in_progress" };
  response = await route.POST(request({ attemptId }));
  assert.equal(response.status, 409);

  shouldFailReserve = true;
  response = await route.POST(request({ attemptId }));
  assert.equal(response.status, 503);
  assert.deepEqual(JSON.parse(logs.at(-1)), { event: "audhd_checkout_start_failed", stage: "reserve", error_class: "Error", error_code: "42P01" });
  shouldFailReserve = false;

  reservation = { kind: "reserved", checkoutReferenceId: "audhd_12345678901234567890123456789012" };
  response = await route.POST(request({ attemptId }));
  assert.equal(response.status, 201);
  assert.deepEqual(await response.json(), { checkoutUrl: "https://checkout.stripe.com/audhd_12345678901234567890123456789012" });
  assert.equal(created, 1);
  assert.deepEqual(bound, { attemptId, browserSecretHash: "hash:abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQ", checkoutReferenceId: "audhd_12345678901234567890123456789012", checkoutSessionId: "cs_live_audhd123" });

  shouldFailCreation = true;
  for (const expectedStage of ["price_config", "stripe_price", "stripe_create"]) {
    failureStage = expectedStage;
    reservation = { kind: "reserved", checkoutReferenceId: "audhd_abcdefghijklmnopqrstuvwxzyABCDEF" };
    response = await route.POST(request({ attemptId }));
    assert.equal(response.status, 503);
    assert.deepEqual(released, { attemptId, browserSecretHash: "hash:abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQ", checkoutReferenceId: "audhd_abcdefghijklmnopqrstuvwxzyABCDEF" });
    assert.deepEqual(JSON.parse(logs.at(-1)), { event: "audhd_checkout_start_failed", stage: expectedStage, error_class: "Error" });
    assert(!logs.at(-1).includes("Stripe unavailable"));
    assert(!logs.at(-1).includes("abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQ"));
  }
  shouldFailCreation = false;
  failureStage = null;

  shouldFailBind = true;
  reservation = { kind: "reserved", checkoutReferenceId: "audhd_abcdefghijklmnopqrstuvwxzyABCDEF" };
  response = await route.POST(request({ attemptId }));
  assert.equal(response.status, 503);
  assert.deepEqual(JSON.parse(logs.at(-1)), { event: "audhd_checkout_start_failed", stage: "bind", error_class: "Error" });
  shouldFailBind = false;

  reservation = { kind: "existing", checkoutSessionId: "cs_live_existing", checkoutReferenceId: "audhd_12345678901234567890123456789012" };
  const createdBeforeExisting = created;
  response = await route.POST(request({ attemptId }));
  assert.equal(response.status, 200);
  assert.equal(created, createdBeforeExisting, "a repeated click reuses the original Session instead of creating another charge opportunity");
  assert.equal(response.headers.get("cache-control"), "no-store");

  reservation = { kind: "existing", checkoutSessionId: "cs_live_expired", checkoutReferenceId: "audhd_12345678901234567890123456789012" };
  reservationSequence = [reservation, { kind: "reserved", checkoutReferenceId: "audhd_renewed1234567890123456789012345" }];
  const createdBeforeExpiredRetry = created;
  response = await route.POST(request({ attemptId }));
  assert.equal(response.status, 201, "a Stripe-confirmed expired Session can be replaced without starting a new test");
  assert.equal(created, createdBeforeExpiredRetry + 1);
  assert.deepEqual(expiredReleased, { attemptId, browserSecretHash: "hash:abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQ", checkoutReferenceId: "audhd_12345678901234567890123456789012", checkoutSessionId: "cs_live_expired" });
  reservationSequence = null;
  const { verifyConversionCheckout, conversionDigest } = load(path.resolve(__dirname, "../../../_analytics/conversionPilot.server.ts"));
  const browser = "00000000-0000-4000-8000-000000000001";
  const market = { market: "no", cookie: "rv_audhd_checkout_attempt_no=abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQ" };
  reservation = { kind: "reserved", checkoutReferenceId: "audhd_12345678901234567890123456789012" };
  Object.assign(process.env, { NORWAY_CHECKOUT_MODE: "test", RV_CONVERSION_MODE: "sandbox", VERCEL_ENV: "preview", RV_CONVERSION_SIGNING_KEY: "ab".repeat(32) });
  const scoped = await route.POST(request({ attemptId, conversionBrowser: browser }, market));
  assert.equal(scoped.status, 201);
  const sandboxResponse = await scoped.json();
  assert.deepEqual(verifyConversionCheckout(browser, sandboxResponse.conversionProof), {
    session: conversionDigest("cs_test_Proof"), price: conversionDigest("price_SandboxProof"),
  });
  assert(!JSON.stringify(sandboxResponse).includes("cs_test_Proof"));
  process.env.VERCEL_ENV = "production";
  const disabled = await route.POST(request({ attemptId, conversionBrowser: browser }, market));
  assert.equal(disabled.status, 201);
  assert.equal((await disabled.json()).conversionProof, undefined);
  console.error = originalConsoleError;
  console.log("PASS: AuDHD Checkout start rejects forged or expired attempts, serializes concurrent starts, and binds one live Session to the browser-owned draft.");
})().catch(error => { console.error(error); process.exitCode = 1; });
