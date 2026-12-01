/* eslint-disable @typescript-eslint/no-require-imports -- isolated checkout and PostgreSQL test. */
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const { readFileSync } = require("node:fs");
const { resolve } = require("node:path");
const { test } = require("node:test");
const { PGlite } = require("@electric-sql/pglite");
const createLoader = require("../../autism-test/test/test-loader.cjs");

test("the Swedish direct checkout links only the enrolled browser to the verified SEK purchase", async () => {
  const db = new PGlite();
  const origin = "https://sandbox.example.test";
  const price = "price_SwedishSandbox";
  Object.assign(process.env, {
    TEST_ACCOUNTS_SITE_ORIGIN: origin, ACCOUNT_PORTAL_ENABLED: "true", DIRECT_CUSTOMER_TESTS_ENABLED: "true",
    VERCEL_ENV: "preview", NEXT_PUBLIC_RV_CONVERSION_PILOT: "sandbox-v1", RV_CONVERSION_MODE: "sandbox",
    RV_CONVERSION_SANDBOX_STUDY: "sv-audhd-v1", RV_CONVERSION_SIGNING_KEY: "aa".repeat(32),
    NORWAY_CHECKOUT_MODE: "test", RV_CONVERSION_DATABASE_URL: "postgres://rv_conversion_writer@invalid.test/postgres",
  });
  const load = createLoader({ postgres: { default: () => async (strings, ...params) => {
    const query = strings.reduce((text, part, index) => text + (index ? "$" + index : "") + part, "");
    return (await db.query(query, params)).rows;
  } } });
  const app = name => load(resolve(__dirname, "../../", name));
  const { directCustomerHandler } = app("_lib/testAccounts/directHandler.server.ts");
  const { POST: collect } = app("api/intern-konvertering/route.ts");
  const { conversionDigest, verifyConversionCheckout } = app("_analytics/conversionPilot.server.ts");
  const { conversionPeriod } = app("kontrollcenter/conversions.ts");
  const { dateShift } = app("kontrollcenter/report.ts");
  let session;
  const inputs = [];
  const handler = directCustomerHandler({
    adapter: () => ({ amount: 7900, parse: () => {}, slug: "audhd" }),
    flags: () => ({ save: true, read: true, checkout: true }), health: async () => true,
    paymentConfig: () => ({ price, live: false }),
    store: { createAttempt: async () => randomUUID(), bindCheckout: async (_id, value) => assert.equal(value, session) },
    stripeClient: () => ({
      prices: { retrieve: async () => ({ livemode: false, active: true, type: "one_time", unit_amount: 7900, currency: "sek" }) },
      checkout: { sessions: { create: async input => {
        inputs.push(input);
        session = "cs_test_Swedish" + inputs.length;
        return { livemode: false, id: session, client_reference_id: input.client_reference_id, url: "https://checkout.stripe.com/" + session };
      } } },
    }),
  });
  const request = (path, body, headers = {}) => new Request(origin + path, { method: "POST",
    headers: { origin, "content-type": "application/json", ...headers }, body: JSON.stringify(body) });
  const call = (browser, event, fields = {}) => collect(request("/api/intern-konvertering", { browser, event, ...fields },
    { "sec-fetch-site": "same-origin", "x-rv-conversion": "conversion-sandbox-v1" })).then(result => result.status);
  const checkout = browser => handler(request("/customer-tests", { action: "checkout", product: "audhd_test",
    consent: "test-guest-processing-v1", ...(browser ? { conversionBrowser: browser } : {}) }));

  try {
    await db.exec("create role anon; create role authenticated");
    for (const migration of ["migrations/202611300001_stripe_verified_payment_journal.sql",
      "migrations/202611300003_controlcenter_sales_views.sql", "sandbox/conversion.sql"]) {
      await db.exec(readFileSync(resolve(__dirname, "../../../supabase", migration), "utf8"));
    }
    assert.equal((await (await checkout()).json()).conversionProof, undefined);
    for (let index = 0; index < 40; index++) {
      const browser = randomUUID();
      assert.equal(await call(browser, "enroll", { channel: "unknown" }), 204);
      assert.equal(await call(browser, "land"), 204);
      assert.equal(await call(browser, "start"), 204);
      if (index >= 30) continue;
      assert.equal(await call(browser, "complete"), 204);
      assert.equal(await call(browser, "paywall"), 204);
      if (index >= 20) continue;
      const response = await checkout(browser);
      assert.equal(response.status, 201);
      const { conversionProof } = await response.json();
      assert(!JSON.stringify(inputs.at(-1)).includes(browser));
      if (index === 0) {
        assert.equal(await call(randomUUID(), "checkout", { proof: conversionProof }), 400);
        process.env.RV_CONVERSION_SANDBOX_STUDY = "no-audhd-v1";
        assert.equal(verifyConversionCheckout(browser, conversionProof), null);
        process.env.RV_CONVERSION_SANDBOX_STUDY = "sv-audhd-v1";
        assert.equal(await call(browser, "checkout", { proof: conversionProof }), 204);
      }
      assert.equal(await call(browser, "checkout", { proof: conversionProof }), 204);
      assert.equal(verifyConversionCheckout(browser, conversionProof).session, conversionDigest(session));
      if (index >= 14) continue;
      const item = index === 10 ? "audhd_test_no" : "audhd_test";
      const currency = index === 11 ? "nok" : "sek";
      await db.query(`insert into public.stripe_verified_payments
        values ($1,$2,$3,array[$4::text],$5,7900,$6,$7,now()-interval '21 days',
          now()-interval '21 days','stripe_event',now(),'[]')`,
      ["pi_sandbox" + index, session, "ch_sandbox" + index, index === 12 ? "price_Other" : price, item, currency, index === 13]);
    }
    process.env.VERCEL_ENV = "production";
    assert.equal((await checkout(randomUUID())).status, 503);
    assert.equal(await call(randomUUID(), "enroll", { channel: "unknown" }), 404);
    await db.exec("update rv_conversion.browsers set joined_at=now()-interval '22 days', expires_at=now()-interval '15 days'; select rv_conversion.seal_weeks()");
    const weekly = (await db.query(`select week::text, channel, offer, paywall, product, currency, visits::int, landings::int,
      starts::int, completions::int, paywalls::int, checkouts::int, buyers::int, orders::int, gross_minor::int as gross
      from rv_conversion.report where channel = 'all'`)).rows;
    assert.equal(weekly.length, 1);
    const [{ week, offer, paywall, product, currency }] = weekly;
    assert.equal(product, "audhd_test");
    assert.equal(currency, "sek");
    const period = { from: week, to: dateShift(week, 6) };
    const metrics = conversionPeriod(weekly, period, "all", offer, paywall);
    assert.equal(metrics.visitorConversion, 10 / 40);
    assert.equal(metrics.landingConversion, 10 / 40);
    assert.equal(metrics.paywallConversion, 10 / 30);
    assert.equal(metrics.revenuePerVisitor, 79000 / 40);
    assert.equal(metrics.orders, 10);
  } finally { await db.close(); }
});
