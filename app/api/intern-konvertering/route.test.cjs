/* eslint-disable @typescript-eslint/no-require-imports -- PostgreSQL integration harness. */
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const { PGlite } = require("@electric-sql/pglite");
const loadModule = require("../../autism-test/test/test-loader.cjs");

test("the conversion sandbox records only consented, ordered journeys and seals journal-verified cohorts", async () => {
  const db = new PGlite();
  const fixture = name => fs.readFileSync(path.join(__dirname, "../../../supabase", name), "utf8");
  const sql = async (strings, ...params) => {
    const statement = strings.reduce((query, part, index) => query + (index ? "$" + index : "") + part, "");
    return (await db.query(statement, params)).rows;
  };
  try {
    await db.exec("create role anon; create role authenticated");
    for (const migration of ["migrations/202611300001_stripe_verified_payment_journal.sql",
      "migrations/202611300003_controlcenter_sales_views.sql", "sandbox/conversion.sql"]) await db.exec(fixture(migration));
    Object.assign(process.env, {
      NEXT_PUBLIC_RV_CONVERSION_PILOT: "sandbox-v1", RV_CONVERSION_MODE: "sandbox", NORWAY_CHECKOUT_MODE: "test",
      RV_CONVERSION_DATABASE_URL: "postgres://rv_conversion_writer@isolated.example.test/postgres",
      RV_CONVERSION_SIGNING_KEY: "aa".repeat(32), VERCEL_ENV: "preview",
    });
    const load = loadModule({ postgres: { default: () => sql } });
    const { POST } = load(path.join(__dirname, "route.ts"));
    const { conversionCheckoutProof, conversionDigest } = load(path.resolve(__dirname, "../../_analytics/conversionPilot.server.ts"));
    const origin = "https://sandbox.example.test";
    const call = (event, browser, fields = {}, headers = {}) => POST(new Request(origin + "/api/intern-konvertering", {
      method: "POST",
      headers: { origin, "sec-fetch-site": "same-origin", "content-type": "application/json",
        "x-rv-conversion": "conversion-sandbox-v1", ...headers },
      body: JSON.stringify({ event, browser, ...fields }),
    })).then(response => response.status);

    await db.exec("set role rv_conversion_writer");
    await assert.rejects(db.query("select * from rv_conversion.browsers"), { code: "42501" });
    await assert.rejects(db.query("select * from public.stripe_verified_payments"), { code: "42501" });
    await assert.rejects(db.query("select rv_conversion.seal_weeks()"), { code: "42501" });
    const revoked = randomUUID();
    assert.equal(await call("start", revoked), 422);
    assert.equal(await call("enroll", revoked, { channel: "unknown" }, { "x-rv-conversion": "internal-v2" }), 403);
    assert.equal(await call("enroll", revoked, { channel: "unknown" }, { cookie: "customer=mock" }), 403);
    assert.equal(await call("enroll", revoked, { channel: "unknown" }, { referer: origin }), 403);
    assert.equal(await call("enroll", revoked, { channel: "unknown", answers: [1, 0] }), 400);
    assert.equal(await call("enroll", revoked, { channel: "https://source.example.test/?private" }), 400);
    assert.equal(await call("withdraw", revoked), 204);
    assert.equal(await call("enroll", revoked, { channel: "unknown" }), 422, "a delayed grant cannot revive a withdrawn code");
    const visitor = randomUUID();
    process.env.VERCEL_ENV = "production";
    assert.equal(await call("enroll", visitor, { channel: "unknown" }), 404);
    assert.equal(conversionCheckoutProof("cs_test_Proof", visitor, "price_Sandbox"), undefined);
    process.env.VERCEL_ENV = "preview";
    const price = "price_Sandbox";
    const paid = [];
    for (let index = 0; index < 80; index++) {
      const browser = randomUUID();
      const position = index % 40;
      assert.equal(await call("enroll", browser, { channel: index < 40 ? "organic_search" : "unknown" }), 204);
      assert.equal(await call("land", browser), 204);
      if (position === 0) {
        assert.equal(await call("paywall", browser), 422);
        assert.equal(await call("enroll", browser, { channel: "email" }), 204, "the first source remains assigned");
      }
      if (position < 30) assert.equal(await call("start", browser), 204);
      if (position < 20) {
        assert.equal(await call("complete", browser), 204);
        assert.equal(await call("paywall", browser), 204);
      }
      if (position < 15) {
        const session = "cs_test_Sandbox" + index;
        const proof = conversionCheckoutProof(session, browser, price);
        assert.equal(await call("checkout", browser, { proof }), 204);
        assert.equal(await call("checkout", browser, { proof }), 204);
        if (position < 10) paid.push({ index, session, price, live: false });
        if (position === 10) paid.push({ index, session, price: "price_Unrelated", live: false });
        if (position === 11) paid.push({ index, session, price, live: true });
        if (position === 0) {
          assert.equal(await call("checkout", visitor, { proof }), 400);
          assert.equal(await call("checkout", browser, { proof: proof.slice(0, -1) + (proof.endsWith("a") ? "b" : "a") }), 400);
        }
      }
    }
    const withdrawnAfterCheckout = randomUUID();
    assert.equal(await call("enroll", withdrawnAfterCheckout, { channel: "social" }), 204);
    for (const step of ["land", "start", "complete", "paywall"]) {
      assert.equal(await call(step, withdrawnAfterCheckout), 204);
    }
    const withdrawnProof = conversionCheckoutProof("cs_test_Withdrawn", withdrawnAfterCheckout, price);
    assert.equal(await call("checkout", withdrawnAfterCheckout, { proof: withdrawnProof }), 204);
    assert.equal(await call("withdraw", withdrawnAfterCheckout), 204);
    assert.equal(await call("checkout", withdrawnAfterCheckout, { proof: withdrawnProof }), 422);

    await db.exec("reset role");
    assert.equal((await db.query("select count(*)::int as n from rv_conversion.report")).rows[0].n, 0);
    assert.equal((await db.query("select count(*)::int as n from rv_conversion.checkouts where browser=$1",
      [conversionDigest(withdrawnAfterCheckout)])).rows[0].n, 0);
    for (const item of paid) {
      await db.query(`insert into public.stripe_verified_payments
        values ($1,$2,$3,array[$4::text],'audhd_test_no',19900,'nok',$5, now()-interval '21 days',
          now()-interval '21 days','stripe_event',now(),'[]')`,
      ["pi_sandbox" + item.index, item.session, "ch_sandbox" + item.index, item.price, item.live]);
    }
    await db.exec("update rv_conversion.browsers set joined_at=now()-interval '22 days', expires_at=now()-interval '15 days'");
    await db.exec("select rv_conversion.seal_weeks(); select rv_conversion.seal_weeks()");
    assert.equal((await db.query("select count(*)::int as n from rv_conversion.browsers")).rows[0].n, 0);
    assert.equal((await db.query("select count(*)::int as n from rv_conversion.checkouts")).rows[0].n, 0);
    assert.equal((await db.query("select count(*)::int as n from public.stripe_verified_payments")).rows[0].n, 24);
    await db.exec("set role rv_controlcenter_reader");
    await assert.rejects(db.query("select * from rv_conversion.checkouts"), { code: "42501" });
    const rows = (await db.query(`select channel, visits::int, landings::int, starts::int, completions::int, paywalls::int,
      checkouts::int, buyers::int, orders::int, gross_minor::int from rv_conversion.report order by channel`)).rows;
    assert.deepEqual(rows[0], { channel: "all", visits: 80, landings: 80, starts: 60, completions: 40, paywalls: 40,
      checkouts: 30, buyers: 20, orders: 20, gross_minor: 398000 });
    assert.deepEqual(rows.slice(1).map(row => [row.channel, row.visits, row.buyers]), [["organic_search", 40, 10], ["unknown", 40, 10]]);
    assert(rows.slice(1).every(row => row.landings === null));
    const { conversionPeriod, conversionRateBasis } = load(path.resolve(__dirname, "../../kontrollcenter/conversions.ts"));
    const { dateShift } = load(path.resolve(__dirname, "../../kontrollcenter/report.ts"));
    const weekly = (await db.query("select week::text, channel, offer, paywall, visits::int, landings::int, starts::int, completions::int, paywalls::int, checkouts::int, buyers::int, orders::int, gross_minor::int as gross from rv_conversion.report")).rows;
    const { week, offer, paywall } = weekly.find(row => row.channel === "all");
    const period = { from: week, to: dateShift(week, 6) };
    const measured = conversionPeriod(weekly, period, "all", offer, paywall);
    assert.equal(measured.visitorConversion, 20 / 80);
    assert.deepEqual(conversionRateBasis(measured, "visitorConversion"), { numerator: 20, denominator: 80 });
    assert.equal(measured.completionRate, 40 / 60);
    assert.equal(measured.paywallConversion, 20 / 40);
    assert.deepEqual(conversionRateBasis(measured, "paywallConversion"), { numerator: 20, denominator: 40 });
    assert.equal(measured.checkoutConversion, 20 / 30);
    assert.equal(measured.revenuePerStart, 398000 / 60);
    assert.equal(conversionPeriod(weekly, period, "unknown", offer, paywall).visitorConversion, 10 / 40);
    assert.equal(conversionPeriod(weekly, period, "unknown", offer, paywall).completionRate, null);
    assert.equal(conversionRateBasis(conversionPeriod(weekly, period, "unknown", offer, paywall), "completionRate"), null);
    assert.equal(conversionPeriod(weekly, { from: week, to: dateShift(week, 5) }, "all", offer, paywall).visitorConversion, null);
    assert.equal(conversionPeriod(weekly, period, "all", "other-price", paywall).orders, null);
  } finally { await db.close(); }
});
