/* eslint-disable @typescript-eslint/no-require-imports -- executable integration test. */
const assert = require("node:assert/strict");
const path = require("node:path");
const { test } = require("node:test");
const loadModule = require("../../autism-test/test/test-loader.cjs");

test("GA4 has separate opt-in and forwards only neutral traffic to the configured test destination", async () => {
  const load = loadModule();
  const { POST } = load(path.join(__dirname, "route.ts"));
  const client = load(path.resolve(__dirname, "../../_analytics/ga4Neutral.client.ts"));
  const values = () => {
    const data = new Map();
    return { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value), removeItem: key => data.delete(key) };
  };
  const origin = "https://sandbox.example.test";
  const network = [];
  const external = [];
  const pending = [];
  const request = (body, extra = {}) => {
    const headers = new Headers({ origin, "sec-fetch-site": "same-origin", "content-type": "application/json",
      "x-rv-external-statistics": "ga4-neutral-sandbox-v2" });
    for (const [name, value] of Object.entries(extra)) headers.set(name, value);
    return POST(new Request(origin + "/api/besoksstatistik-ga4", { method: "POST", headers, body: JSON.stringify(body) }));
  };
  const originalFetch = global.fetch;
  global.fetch = (url, options) => {
    if (typeof url === "string" && url.startsWith("/")) {
      network.push({ url, options });
      const response = request(JSON.parse(options.body), options.headers);
      pending.push(response);
      return response;
    }
    external.push({ url, options });
    return Promise.resolve(new Response(null, { status: 204 }));
  };
  global.location = new URL(origin + "/?utm_source=google&utm_medium=cpc&private_parameter=hidden");
  global.document = { referrer: "https://www.google.com/?q=hidden", visibilityState: "visible" };
  global.localStorage = values();
  global.sessionStorage = values();
  try {
    Object.assign(process.env, {
      RV_GA4_NEUTRAL_MODE: "sandbox", RV_GA4_NEUTRAL_TEST_MEASUREMENT_ID: "G-EXAMPLE123",
      RV_GA4_NEUTRAL_TEST_SECRET: "sandbox-fixture", VERCEL_ENV: "preview", RV_GA4_NEUTRAL_DEBUG: "1",
    });
    const body = { client: "123.456", page: "home", channel: "paid_search" };
    assert.equal((await request(body, { "x-rv-external-statistics": "conversion-sandbox-v1" })).status, 403);
    assert.equal((await request(body, { cookie: "customer=mock" })).status, 403);
    assert.equal((await request(body, { referer: origin + "/adhd-test" })).status, 403);
    assert.equal((await request({ ...body, page: "/adhd-test" })).status, 400);
    assert.equal((await request({ ...body, purchase: true })).status, 400);
    assert.equal((await request({ ...body, channel: "https://example.test/hidden" })).status, 400);
    localStorage.setItem("rv_internal_analytics_consent_v2", "granted");
    client.recordGa4NeutralPage("/");
    assert.equal(network.length, 0, "internal statistics consent does not grant GA4");
    client.setGa4NeutralChoice(true);
    client.recordGa4NeutralPage("/");
    client.recordGa4NeutralPage("/");
    global.location = new URL(origin + "/adhd-test/test");
    client.recordGa4NeutralPage("/adhd-test/test");
    client.clearGa4NeutralSession("sandbox");
    global.location = new URL(origin + "/bocker");
    client.recordGa4NeutralPage("/bocker");
    client.setGa4NeutralChoice(false);
    client.recordGa4NeutralPage("/bocker");
    assert.deepEqual((await Promise.all(pending)).map(response => response.status), [204, 204]);
    assert.equal(network.length, 2);
    assert.equal(external.length, 2);
    assert(network.every(call => call.options.credentials === "omit" && call.options.referrerPolicy === "no-referrer"));
    assert(external.every(call => call.url.hostname === "region1.google-analytics.com"
      && call.url.searchParams.get("measurement_id") === "G-EXAMPLE123"));
    const forwarded = external.map(call => JSON.parse(call.options.body));
    assert.deepEqual(forwarded.map(event => event.events[0].params.page_group), ["home", "catalog"]);
    assert(forwarded.every(event => event.events[0].name === "page_view" && event.consent.ad_user_data === "DENIED"
      && event.events[0].params.debug_mode === true));
    assert.notEqual(forwarded[0].client_id, forwarded[1].client_id, "a sensitive SPA route breaks the neutral session");
    assert.deepEqual(forwarded.map(event => event.events[0].params.page_location), ["https://www.relationsvarning.se/", "https://www.relationsvarning.se/bocker"]);
    assert(!JSON.stringify(forwarded).match(/hidden|google\.com|sandbox\.example|adhd-test|purchase|page_referrer/));
    process.env.VERCEL_ENV = "production";
    assert.equal((await request(body)).status, 404);
    assert.equal(external.length, 2);

    Object.assign(process.env, {
      RV_GA4_NEUTRAL_MODE: "production", RV_GA4_NEUTRAL_PRODUCTION_MEASUREMENT_ID: "G-PRODUCTION123",
      RV_GA4_NEUTRAL_PRODUCTION_SECRET: "production-fixture",
    });
    const productionConsent = { "x-rv-external-statistics": "ga4-neutral-v2" };
    assert.equal((await request(body, productionConsent)).status, 404, "requires verified production setup");
    process.env.RV_GA4_NEUTRAL_PRODUCTION_REVIEW = "neutral-v2-approved";
    assert.equal((await request(body)).status, 403, "test consent cannot be used in production");
    for (const id of ["G-EBHPW97SVD", "G-EXAMPLE123", "G-XWVSHHNY7G"]) {
      process.env.RV_GA4_NEUTRAL_PRODUCTION_MEASUREMENT_ID = id;
      assert.equal((await request(body, productionConsent)).status, 404, "synthetic and legacy streams are forbidden");
    }
    process.env.RV_GA4_NEUTRAL_PRODUCTION_MEASUREMENT_ID = "G-PRODUCTION123";
    client.setGa4NeutralChoice(true);
    global.location = new URL(origin + "/");
    client.recordGa4NeutralPage("/", "production");
    assert.equal(network.length, 2, "test browser consent cannot be reused");
    client.setGa4NeutralChoice(true, "production");
    client.recordGa4NeutralPage("/", "production");
    assert.equal((await pending.at(-1)).status, 204);
    assert.equal(external.at(-1).url.searchParams.get("measurement_id"), "G-PRODUCTION123");
    assert.equal(JSON.parse(external.at(-1).options.body).events[0].params.debug_mode, undefined);
    client.setGa4NeutralChoice(false, "production");
    assert.equal((await request({ ...body, page: "test" }, productionConsent)).status, 400);
    assert.equal(external.length, 3);

    process.env.RV_GA4_NEUTRAL_MODE = "historical";
    assert.equal((await request(body, productionConsent)).status, 404, "the historical stream needs its own credential");
    process.env.GA4_MEASUREMENT_PROTOCOL_API_SECRET = "historical-fixture";
    process.env.VERCEL_ENV = "preview";
    assert.equal((await request(body, productionConsent)).status, 404, "preview must never write into historical data");
    process.env.VERCEL_ENV = "production";
    assert.equal((await request({ ...body, page: "test", campaign: "private-token" }, productionConsent)).status, 400);
    assert.equal((await request(body, productionConsent)).status, 204);
    const historical = external.at(-1);
    assert.equal(historical.url.searchParams.get("measurement_id"), "G-XWVSHHNY7G");
    const historicalPayload = JSON.parse(historical.options.body);
    assert.deepEqual(historicalPayload.events.map(event => event.name), ["campaign_details", "page_view"]);
    assert.deepEqual(historicalPayload.events[0].params, { source: "search", medium: "cpc", session_id: 123 });
    assert.equal(historicalPayload.events[1].params.page_location, "https://www.relationsvarning.se/");
    assert.deepEqual(historicalPayload.consent, { ad_user_data: "DENIED", ad_personalization: "DENIED" });

    client.setGa4NeutralChoice(true, "production");
    const firstView = external.length;
    for (const pathname of ["/", "/", "/bocker", "/bocker", "/"]) {
      global.location = new URL(origin + pathname);
      client.recordGa4NeutralPage(pathname, "production");
    }
    await Promise.all(pending);
    const navigation = external.slice(firstView).map(call => JSON.parse(call.options.body));
    assert.deepEqual(navigation.map(event => event.events.map(item => item.name)), [["page_view"], ["page_view"], ["page_view"]]);
    assert.deepEqual(navigation.map(event => event.events[0].params.page_group), ["home", "catalog", "home"]);
    assert.equal(new Set(navigation.map(event => event.client_id)).size, 1);
  } finally {
    global.fetch = originalFetch;
    for (const key of ["RV_GA4_NEUTRAL_MODE", "RV_GA4_NEUTRAL_TEST_MEASUREMENT_ID", "RV_GA4_NEUTRAL_TEST_SECRET",
      "RV_GA4_NEUTRAL_PRODUCTION_MEASUREMENT_ID", "RV_GA4_NEUTRAL_PRODUCTION_SECRET", "RV_GA4_NEUTRAL_PRODUCTION_REVIEW", "RV_GA4_NEUTRAL_DEBUG", "GA4_MEASUREMENT_PROTOCOL_API_SECRET", "VERCEL_ENV"]) delete process.env[key];
  }
});
