/* eslint-disable @typescript-eslint/no-require-imports -- Node integration harness. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { once } = require("node:events");
const { PGlite } = require("@electric-sql/pglite");
const Stripe = require("stripe");
const createLoader = require("../../../autism-test/test/test-loader.cjs");

const actualSandbox = process.argv.includes("--sandbox");
const now = Math.floor(Date.now() / 1000);
const secret = "local-journal-test-only";
const request = (query = "", token = "Bearer " + secret) => new Request(
  "http://localhost/api/cron/stripe-payment-journal" + query, { headers: { authorization: token } },
);

async function main() {
  const key = actualSandbox ? process.env.STRIPE_PAYMENT_JOURNAL_KEY : "rk_test_local_fixture";
  assert(/^(?:rk|sk)_test_/.test(key ?? ""), "Set a Stripe Sandbox key in STRIPE_PAYMENT_JOURNAL_KEY");
  // The real route still requires a restricted key. The harness may use an
  // existing standard Sandbox key for SDK calls rather than mint another key.
  const routeKey = key.startsWith("sk_test_") ? "rk_test_sandbox_harness" : key;
  process.env.STRIPE_PAYMENT_JOURNAL_KEY = routeKey;
  process.env.STRIPE_PAYMENT_JOURNAL_DATABASE_URL = "postgres://in-memory-fixture";
  process.env.CRON_SECRET = secret;
  process.env.VERCEL_ENV = "preview";
  delete process.env.STRIPE_PAYMENT_JOURNAL_MODE;
  const db = new PGlite();
  const fixture = actualSandbox ? null : createFixture();
  try {
    await db.exec("create role anon; create role authenticated;");
    for (const file of ["202610100001_stripe_shadow_ledger.sql", "202611300001_stripe_verified_payment_journal.sql"]) {
      await db.exec(fs.readFileSync(path.join(__dirname, "../../../../supabase/migrations", file), "utf8"));
    }
    await db.exec(`
      create role rv_stripe_journal;
      grant usage on schema public to rv_stripe_journal;
      grant select on public.stripe_verified_payments to rv_stripe_journal;
      create policy stripe_journal_test on public.stripe_verified_payments
        to rv_stripe_journal using (not livemode) with check (not livemode);
      set role rv_stripe_journal;
    `);
    const sql = async (strings, ...params) => {
      const statement = strings.reduce((out, chunk, index) => out + (index ? "$" + index : "") + chunk, "");
      // Match Postgres.js, which JSON-encodes even strings bound to JSONB.
      return (await db.query(statement, params, { serializers: { 3802: JSON.stringify } })).rows;
    };
    sql.json = value => value;
    if (fixture) {
      fixture.server.listen(0, "127.0.0.1");
      await once(fixture.server, "listening");
    }
    class TestStripe extends Stripe {
      constructor(apiKey, options) {
        super(apiKey === routeKey ? key : apiKey,
          fixture ? { ...options, host: "127.0.0.1", port: fixture.server.address().port, protocol: "http" } : options);
      }
    }
    const load = createLoader({ postgres: { default: () => sql }, stripe: { default: TestStripe } });
    const { GET } = load(path.join(__dirname, "route.ts"));
    assert.equal((await GET(request("", "Bearer wrong"))).status, 401);
    assert.deepEqual(await (await GET(request())).json(), { mode: "disabled" });
    process.env.STRIPE_PAYMENT_JOURNAL_MODE = "audit";
    assert.equal((await GET(request("?repair=1"))).status, 403);
    assert.equal((await GET(request("?from=3"))).status, 400);
    if (fixture) {
      process.env.VERCEL_ENV = "production";
      assert.equal((await GET(request())).status, 503, "a test key cannot be used in production");
      process.env.VERCEL_ENV = "preview";
      process.env.STRIPE_PAYMENT_JOURNAL_KEY = "rk_live_never_used";
      assert.equal((await GET(request())).status, 503, "a live key cannot be used outside production");
    }
    process.env.STRIPE_PAYMENT_JOURNAL_KEY = routeKey;

    let sandboxSession;
    if (actualSandbox) {
      const id = process.env.STRIPE_JOURNAL_TEST_SESSION_ID;
      assert(id?.startsWith("cs_test_"), "Set STRIPE_JOURNAL_TEST_SESSION_ID to a paid Sandbox Checkout session");
      const stripe = new TestStripe(key, { timeout: 6000, maxNetworkRetries: 1 });
      sandboxSession = await stripe.checkout.sessions.retrieve(id);
      assert.equal(sandboxSession.payment_status, "paid");
      assert.equal(sandboxSession.livemode, false);
      assert(sandboxSession.amount_total > 0 && sandboxSession.created >= now - 86400, "Use a paid test session from the last day");
    } else {
      process.env.STRIPE_PAYMENT_PRODUCT_MAP_JSON = JSON.stringify({
        iq_test: { priceIds: ["price_iq"] }, lite_autism_book: { priceIds: ["price_book"] },
      });
    }
    const query = "?from=" + ((sandboxSession?.created ?? now - 3600) - 60) + "&until=" + now;
    const historyQuery = "?history=1&until=" + now;
    const call = async suffix => {
      const response = await GET(request(query + suffix));
      assert.equal(response.status, 200, JSON.stringify(await response.clone().json()));
      return response.json();
    };
    const audit = await call("");
    assert.equal(audit.repair, false);
    assert(audit.missing > 0);
    if (fixture) {
      assert.equal(audit.missing, 2);
      assert.deepEqual(audit.totalsMinor, { sek: 17800 });
      assert.equal(audit.paidInWindow, 2);
      assert.deepEqual(audit.paidInWindowTotalsMinor, audit.totalsMinor);
      const history = await GET(request(historyQuery));
      assert.equal(history.status, 200);
      const report = await history.json();
      assert.equal(report.importReady, true);
      assert.equal(report.missing, 3);
      assert.equal(report.applied, false);
      assert.deepEqual(report.totalsMinor, { sek: 17800, usd: 699 });
      assert.deepEqual(report.recoveredProducts, { "iq_test:usd": { orders: 1, grossMinor: 699 } });
      assert.equal((await GET(request(historyQuery + "&repair=1"))).status, 403);
    }
    assert.deepEqual(await sql`select * from stripe_verified_payments`, []);
    assert.equal((await sql`select has_table_privilege(current_user, 'public.stripe_verified_payments', 'INSERT') as allowed`)[0].allowed, false);

    process.env.STRIPE_PAYMENT_JOURNAL_MODE = "repair";
    assert.equal((await GET(request(query + "&repair=1"))).status, 503);
    await db.exec("reset role");
    assert.equal((await GET(request(query))).status, 503, "a database owner bypasses RLS and is rejected");
    await db.exec("grant insert, update on public.stripe_verified_payments to rv_stripe_journal; set role rv_stripe_journal;");
    process.env.STRIPE_PAYMENT_JOURNAL_MODE = "audit";
    assert.equal((await GET(request(query))).status, 503, "audit requires a database role without write access");
    process.env.STRIPE_PAYMENT_JOURNAL_MODE = "repair";
    const scheduled = async () => {
      const response = await GET(request());
      assert.equal(response.status, 200);
      const result = await response.json();
      assert.equal(result.repair, true);
      assert.equal(result.until - result.from, 3 * 86400);
    };
    await Promise.all([call("&repair=1"), fixture ? scheduled() : call("&repair=1")]);
    const replay = await call("&repair=1");
    assert.equal(replay.missing, 0);
    assert.equal(replay.differences, 0);
    assert.equal(replay.captured, audit.captured);
    assert.deepEqual(replay.totalsMinor, audit.totalsMinor);
    const orders = await sql`select * from stripe_verified_payments order by amount_minor`;
    assert.equal(orders.length, replay.captured);
    assert(orders.every(order => !order.livemode));
    if (sandboxSession) {
      const saved = orders.filter(order => order.stripe_checkout_session_id === sandboxSession.id);
      assert.equal(saved.length, 1);
      assert.equal(Number(saved[0].amount_minor), sandboxSession.amount_total);
      assert.equal(saved[0].currency, sandboxSession.currency);
      const expectedRefund = process.env.STRIPE_JOURNAL_EXPECTED_REFUND_MINOR;
      if (expectedRefund !== undefined) {
        const refunds = saved[0].adjustments.filter(adjustment => adjustment.kind === "refund" && adjustment.status === "succeeded");
        assert.equal(refunds.reduce((sum, refund) => sum + refund.amount_minor, 0), Number(expectedRefund));
      }
      const expectedProduct = process.env.STRIPE_JOURNAL_EXPECTED_PRODUCT;
      if (expectedProduct) assert.equal(saved[0].product_key, expectedProduct);
    }

    if (fixture) {
      assert.equal(orders[0].stripe_payment_intent_id, "pi_iq", "late payment for an older Checkout");
      assert.equal(orders[0].paid_time_source, "stripe_event");
      assert.equal(new Date(orders[0].paid_at).getTime(), (now - 50) * 1000);
      assert.equal(orders[1].paid_time_source, "balance_transaction");
      assert.equal(Number(orders[1].amount_minor), 9900, "actual discount, not product list price");
      assert.equal(orders[1].product_key, "lite_autism_book");
      assert.equal(orders[1].adjustments.length, 2);
      fixture.refundStatus = "succeeded";
      assert.equal((await call("")).differences, 1);
      await call("&repair=1");
      assert.equal((await call("")).differences, 0);
      fixture.mismatch = true;
      const failed = await GET(request(query + "&repair=1"));
      assert.equal(failed.status, 503);
      assert.equal((await failed.json()).failed, 1);
      fixture.mismatch = false;
      fixture.overflow = true;
      const overflow = await GET(request(query + "&repair=1"));
      assert.equal(overflow.status, 503);
      assert.equal((await overflow.json()).truncated, true);
      assert.equal((await sql`select * from stripe_verified_payments`).length, 2);
      fixture.overflow = false;

      assert.equal((await GET(request("?history=1&repair=1"))).status, 400);
      fixture.unknownHistoricalProduct = true;
      const blocked = await GET(request(historyQuery + "&repair=1"));
      assert.equal(blocked.status, 503);
      assert.equal((await blocked.json()).applied, false);
      assert.equal((await sql`select * from stripe_verified_payments`).length, 2);
      fixture.unknownHistoricalProduct = false;
      const imported = await GET(request(historyQuery + "&repair=1"));
      assert.equal(imported.status, 200);
      assert.equal((await imported.json()).applied, true);
      const importedAgain = await GET(request(historyQuery + "&repair=1"));
      assert.equal(importedAgain.status, 200);
      assert.equal((await importedAgain.json()).missing, 0);
      const [older] = await sql`select product_key, amount_minor, currency from stripe_verified_payments where currency='usd'`;
      assert.equal(older.product_key, "iq_test");
      assert.equal(Number(older.amount_minor), 699);
      assert.equal(older.currency, "usd");
      assert.equal((await sql`select * from stripe_verified_payments`).length, 3);
    }
    await assert.rejects(sql`update stripe_verified_payments set livemode = true`, /row-level security/);
    await assert.rejects(sql`delete from stripe_verified_payments`, /permission denied/);
    await db.exec("reset role");
    if (fixture) {
      const [adjustments] = await sql`select
        sum(amount_minor) filter (where kind = 'refund' and status = 'succeeded') as refunded,
        sum(amount_minor) filter (where kind = 'dispute' and status = 'under_review') as disputed
        from stripe_verified_payment_adjustments`;
      assert.equal(Number(adjustments.refunded), 2200);
      assert.equal(Number(adjustments.disputed), 7900);
    }
    assert.deepEqual(await sql`select * from stripe_payments`, []);
    assert.deepEqual(await sql`select * from stripe_webhook_events`, []);
    await db.exec("set role anon");
    await assert.rejects(sql`select * from stripe_verified_payments`, /permission denied/);
    await assert.rejects(sql`select * from stripe_verified_payment_adjustments`, /permission denied/);
    await db.exec("reset role");
    console.log(actualSandbox
      ? "PASS: real Stripe Sandbox capture, read-only audit and repeatable repair against isolated PostgreSQL engine."
      : "PASS: Stripe SDK over local HTTP and isolated PostgreSQL, including late capture, discount, refund, dispute, concurrency, authorization and bounded failure.");
  } finally {
    fixture?.server.close();
    await db.close();
  }
}

function createFixture() {
  const rows = [
    { id: "cs_test_book", payment_intent: "pi_book", status: "complete", payment_status: "paid", amount_total: 9900 },
    { id: "cs_test_iq", payment_intent: "pi_iq", status: "complete", payment_status: "paid", amount_total: 7900, created: now - 7 * 86400 },
    { id: "cs_test_iq_us", payment_intent: "pi_iq_us", status: "complete", payment_status: "paid", amount_total: 699,
      currency: "usd", created: now - 46 * 86400 },
    { id: "cs_test_cancel", payment_intent: null, status: "expired", payment_status: "unpaid", amount_total: 3900 },
  ].map(row => ({ created: now - 360, currency: "sek", mode: "payment", livemode: false, ...row }));
  const events = [
    { id: "evt_paid", created: now - 50, type: "payment_intent.succeeded", data: { object: { id: "pi_iq" } } },
    { id: "evt_dispute", created: now - 12, type: "charge.dispute.updated", data: { object: { charge: "ch_pi_iq" } } },
  ].map(event => ({ ...event, livemode: false }));
  const list = (data, has_more = false) => ({ object: "list", data, has_more });
  const fixture = { refundStatus: "pending", mismatch: false, overflow: false, unknownHistoricalProduct: false };
  const chargeFor = row => ({
    id: "ch_" + row.payment_intent, payment_intent: row.payment_intent, paid: true, captured: true, status: "succeeded",
    currency: row.currency, livemode: false, amount_captured: row.amount_total - (fixture.mismatch && row.payment_intent === "pi_iq" ? 1 : 0),
    balance_transaction: { created: row.currency === "usd" ? row.created + 5 : now - 20 },
  });
  const linesFor = row => list([{ quantity: 1, description: row.currency === "usd" ? "Old IQ title" : "Test label",
    price: {
      id: row.id === "cs_test_book" ? "price_book" : row.currency === "usd" ? "price_iq_us" : "price_iq",
      unit_amount: 14900,
      product: row.currency === "usd" ? fixture.unknownHistoricalProduct ? "prod_unknown" : "prod_U2TzGyBzxbHgyI" : null,
    },
  }]);
  const intentFor = row => ({
    id: row.payment_intent, livemode: false, status: "succeeded", currency: row.currency, amount_received: row.amount_total,
    latest_charge: chargeFor(row),
  });
  fixture.server = http.createServer((req, res) => {
    const { pathname, searchParams } = new URL(req.url, "http://127.0.0.1");
    const id = pathname.split("/")[4] ?? pathname.split("/")[3];
    const intentId = searchParams.get("payment_intent");
    const currency = "sek";
    const historic = searchParams.get("status") === "complete";
    const inHistory = row => row.payment_status === "paid" && row.created < Number(searchParams.get("created[lt]"));
    let payload;
    if (req.method !== "GET" || req.headers.authorization !== "Bearer rk_test_local_fixture") payload = undefined;
    else if (pathname === "/v1/events") payload = list(events);
    else if (pathname === "/v1/checkout/sessions") {
      const active = rows.filter(row => intentId ? row.payment_intent === intentId :
        historic ? inHistory(row) : row.created >= Number(searchParams.get("created[gte]")));
      const listStart = Number((searchParams.get("starting_after") ?? "_0").split("_").at(-1));
      payload = !intentId && fixture.overflow
        ? list(Array.from({ length: 100 }, (_, i) => ({ id: "cs_test_overflow_" + (listStart + i + 1) })), listStart < 200)
        : list(historic ? active.map(row => ({ ...row, line_items: linesFor(row) })) : active);
    } else if (pathname.endsWith("/line_items")) {
      payload = linesFor(rows.find(row => row.id === id));
    } else if (pathname.startsWith("/v1/checkout/sessions/")) payload = rows.find(row => row.id === id);
    else if (pathname === "/v1/charges") payload = list(rows.filter(inHistory).map(chargeFor));
    else if (pathname === "/v1/payment_intents") payload = list(rows.filter(inHistory).map(intentFor));
    else if (pathname.startsWith("/v1/charges/")) payload = { payment_intent: "pi_iq" };
    else if (pathname.startsWith("/v1/payment_intents/") && searchParams.get("expand[0]") === "latest_charge.balance_transaction") {
      payload = intentFor(rows.find(row => row.payment_intent === id));
    } else if (pathname === "/v1/refunds") payload = list(!intentId || intentId === "pi_book" ? [
      { id: "re_book", amount: 1900, currency, payment_intent: "pi_book", status: "succeeded", created: now - 13 },
      { id: "re_pending", amount: 300, currency, payment_intent: "pi_book", status: fixture.refundStatus, created: now - 10 },
    ] : []);
    else if (pathname === "/v1/disputes") payload = list(!intentId || intentId === "pi_iq" ? [
      { id: "dp_iq", amount: 7900, currency, payment_intent: "pi_iq", livemode: false, status: "under_review", created: now - 12 },
    ] : []);
    res.writeHead(payload ? 200 : 400, { "Content-Type": "application/json" });
    res.end(JSON.stringify(payload ?? { error: { type: "invalid_request_error", message: "Unexpected fixture endpoint" } }));
  });
  return fixture;
}

main().catch(error => {
  if (actualSandbox && error instanceof Stripe.errors.StripeError) console.error("Stripe Sandbox API failed:", error.type, error.statusCode);
  else console.error(error);
  process.exitCode = 1;
});
