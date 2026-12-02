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
  const start = new Date(Date.now() - 3_600_000).toISOString();
  Object.assign(process.env, {
    TEST_ACCOUNTS_SITE_ORIGIN: origin, ACCOUNT_PORTAL_ENABLED: "true", DIRECT_CUSTOMER_TESTS_ENABLED: "true",
    VERCEL_ENV: "preview", NEXT_PUBLIC_RV_CONVERSION_PILOT: "sandbox-v1", RV_CONVERSION_MODE: "sandbox",
    RV_CONVERSION_SANDBOX_STUDY: "sv-audhd-v1", RV_CONVERSION_SIGNING_KEY: "aa".repeat(32),
    RV_CONVERSION_SANDBOX_START: start,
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
  const consent = { channel: "unknown", adult: true, terms: "sv-audhd-18-v1" };
  const checkout = browser => handler(request("/customer-tests", { action: "checkout", product: "audhd_test",
    consent: "test-guest-processing-v1", ...(browser ? { conversionBrowser: browser } : {}) }));

  try {
    await db.exec("create role anon; create role authenticated");
    for (const migration of ["migrations/202611300001_stripe_verified_payment_journal.sql",
      "migrations/202611300003_controlcenter_sales_views.sql", "sandbox/conversion.sql"]) {
      await db.exec(readFileSync(resolve(__dirname, "../../../supabase", migration), "utf8"));
    }
    assert.equal((await (await checkout()).json()).conversionProof, undefined);
    const minor = randomUUID();
    assert.equal(await call(minor, "enroll", { ...consent, adult: false }), 400);
    assert.equal(await call(minor, "enroll", { channel: "unknown" }), 400);
    assert.equal(await call(minor, "enroll", { ...consent, terms: "older" }), 400);
    assert.equal(await call(minor, "enroll", { ...consent, birthdate: "2011-01-01" }), 400);
    assert.equal(await call(minor, "land"), 422);
    process.env.RV_CONVERSION_SANDBOX_START = new Date(Date.now() + 60_000).toISOString();
    assert.equal(await call(minor, "enroll", consent), 410);
    process.env.RV_CONVERSION_SANDBOX_START = new Date(Date.now() - 30 * 86_400_000 + 3_600_000).toISOString();
    const late = randomUUID();
    assert.equal(await call(late, "enroll", consent), 204);
    const [lateRow] = (await db.query("select consent_version, expires_at from rv_conversion.browsers where code=$1", [conversionDigest(late)])).rows;
    assert.equal(lateRow.consent_version, consent.terms);
    assert.equal(new Date(lateRow.expires_at).getTime(), Date.parse(process.env.RV_CONVERSION_SANDBOX_START) + 30 * 86_400_000);
    process.env.RV_CONVERSION_SANDBOX_START = new Date(Date.now() - 30 * 86_400_000 - 1000).toISOString();
    assert.equal(await call(late, "land"), 410);
    assert.equal(await call(late, "withdraw"), 204);
    assert.equal(await call(minor, "enroll", consent), 410);
    assert.equal((await db.query("select count(*)::int as n from rv_conversion.browsers where code=$1 and channel is null and consent_version is null", [conversionDigest(late)])).rows[0].n, 1);
    process.env.RV_CONVERSION_SANDBOX_START = start;
    for (let index = 0; index < 40; index++) {
      const browser = randomUUID();
      assert.equal(await call(browser, "enroll", consent), 204);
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
    assert.equal((await db.query("select count(*)::int as n from rv_conversion.browsers")).rows[0].n, 0);
    assert.equal((await db.query("select count(*)::int as n from rv_conversion.checkouts")).rows[0].n, 0);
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
    await db.exec("update rv_conversion.weekly set week = (now() at time zone 'Europe/Stockholm')::date - 181; select rv_conversion.seal_weeks()");
    assert.equal((await db.query("select count(*)::int as n from rv_conversion.report")).rows[0].n, 0);
  } finally { await db.close(); }
});

test("the browser requires an adult affirmation and retries withdrawal without resuming measurement", async () => {
  const flag = process.env.NEXT_PUBLIC_RV_CONVERSION_PILOT;
  process.env.NEXT_PUBLIC_RV_CONVERSION_PILOT = "sandbox-v1";
  const load = createLoader();
  const client = load(resolve(__dirname, "../../_analytics/conversionPilot.client.ts"));
  const values = new Map(), events = [];
  const original = Object.getOwnPropertyDescriptors(globalThis);
  const now = Date.now();
  const window = { from: now - 60_000, until: now + 60_000 };
  let online = true;
  Object.assign(globalThis, {
    localStorage: { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key) },
    location: new URL("https://example.test/audhd-test"),
    document: { referrer: "" },
    fetch: async (_url, request) => {
      events.push(JSON.parse(request.body));
      if (!online) throw new Error("Offline");
      return new Response(null, { status: 204 });
    },
  });
  try {
    assert.equal(await client.grantConversion("sv-audhd-v1", false, window), false);
    assert.equal(await client.grantConversion("sv-audhd-v1", true, { from: now - 100, until: now - 1 }), false);
    assert.equal(values.size, 0);
    assert.equal(events.length, 0);
    assert.equal(await client.grantConversion("sv-audhd-v1", true, window), true);
    const [{ browser }] = events;
    assert.deepEqual(events[0], { event: "enroll", browser, channel: "unknown", adult: true, terms: "sv-audhd-18-v1" });
    assert.equal(client.conversionBrowser("audhd_test_no"), undefined);
    online = false;
    assert.equal(await client.withdrawConversion(), false);
    assert.equal(client.conversionBrowser("audhd_test"), undefined);
    client.recordConversionStage("audhd_test", "land");
    assert.equal(await client.grantConversion("sv-audhd-v1", true, window), false);
    online = true;
    assert.equal(await client.withdrawConversion(), true);
    assert.equal(values.size, 0);
    assert.deepEqual(events.map(event => event.event), ["enroll", "withdraw", "withdraw"]);
  } finally {
    for (const name of ["localStorage", "location", "document", "fetch"]) {
      if (original[name]) Object.defineProperty(globalThis, name, original[name]);
      else delete globalThis[name];
    }
    if (flag === undefined) delete process.env.NEXT_PUBLIC_RV_CONVERSION_PILOT;
    else process.env.NEXT_PUBLIC_RV_CONVERSION_PILOT = flag;
  }
});
