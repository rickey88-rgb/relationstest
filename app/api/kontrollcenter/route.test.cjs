/* eslint-disable @typescript-eslint/no-require-imports -- PostgreSQL integration harness. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const { PGlite } = require("@electric-sql/pglite");
const loadModule = require("../../autism-test/test/test-loader.cjs");

test("the dashboard is admin-only and reads Stripe facts as Stockholm days and separate currencies", async () => {
  const db = new PGlite();
  const fromApp = name => path.resolve(__dirname, "../../", name);
  const migration = name => fs.readFileSync(path.join(__dirname, "../../../supabase/migrations", name), "utf8");
  const identity = "15207de8-f63a-48de-a12f-8a8eedcf7a63";
  const token = "Bearer synthetic-admin-only";
  let cookieUser = null;
  let queries = 0;
  let releaseTraffic;
  let trafficStarted;
  const sql = async (strings, ...params) => {
    queries += 1;
    const statement = strings.reduce((result, part, index) => result + (index ? "$" + index : "") + part, "");
    if (trafficStarted && statement.includes("rv_first_party.site_traffic")) {
      await new Promise(resolve => { releaseTraffic = resolve; trafficStarted(); });
    }
    return (await db.query(statement, params)).rows;
  };
  sql.array = value => value;

  try {
    await db.exec("create role anon; create role authenticated; create role service_role;");
    await db.exec(migration("202611300001_stripe_verified_payment_journal.sql"));
    await db.exec(migration("202611300003_controlcenter_sales_views.sql"));
    await db.exec(migration("202611300004_controlcenter_first_party_counts.sql"));
    await db.exec(migration("202611300005_controlcenter_traffic_and_funnel.sql"));
    await db.exec(migration("202611300006_controlcenter_norway_ads_cost.sql"));
    await db.exec(migration("202612010001_controlcenter_price_sales.sql"));
    await db.exec(migration("202612020001_controlcenter_aggregate_statistics.sql"));
    await db.exec(fs.readFileSync(path.join(__dirname, "../../../supabase/sandbox/conversion.sql"), "utf8"));
    process.env.NEXT_PUBLIC_RV_FIRST_PARTY_ANALYTICS = "1";
    process.env.NEXT_PUBLIC_RV_CONVERSION_PILOT = "sandbox-v1";
    const load = loadModule({
      postgres: { default: url => {
        assert.equal(new URL(url).searchParams.get("max_pipeline"), "0");
        return sql;
      } },
      "../_lib/authSession.server": { authenticatedUser: async () => cookieUser },
      "../_lib/testAccounts/directAuth.server": { directIdentity: async actual => actual === token ? { userId: identity } : actual === "Bearer customer" ? { userId: "other" } : null },
    });
    const { npfPrices } = load(fromApp("_content/npfPricing.ts"));
    const { GET } = load(path.join(__dirname, "route.ts"));
    const { GET: access } = load(path.join(__dirname, "access/route.ts"));
    const request = (query, header) => new Request("https://example.test/api/kontrollcenter?" + query, { headers: header ? { authorization: header } : undefined });
    const cookieRequest = new Request("https://example.test/api/kontrollcenter/access", { headers: { cookie: "session=synthetic" } });
    process.env.RV_CONTROLCENTER_ADMIN_USER_IDS = identity;
    process.env.RV_CONTROLCENTER_DATABASE_URL = "postgres://rv_controlcenter_reader@isolated.example.test/postgres";
    assert.equal((await GET(request("period=all"))).status, 401);
    assert.equal((await GET(request("period=all", "Bearer customer"))).status, 403);
    assert.equal((await access(request(""))).status, 401);
    assert.equal((await access(request("", "Bearer customer"))).status, 403);
    const allowed = await access(request("", token));
    assert.equal(allowed.status, 204);
    assert.equal(allowed.headers.get("cache-control"), "private, no-store");
    assert.equal(await allowed.text(), "");
    cookieUser = { id: identity };
    assert.equal((await access(cookieRequest)).status, 401);
    cookieUser = { id: identity, email_confirmed_at: "2026-01-01", is_anonymous: true };
    assert.equal((await access(cookieRequest)).status, 401);
    cookieUser = { id: "other", email_confirmed_at: "2026-01-01" };
    assert.equal((await access(cookieRequest)).status, 403);
    cookieUser = { id: identity, email_confirmed_at: "2026-01-01" };
    assert.equal((await access(cookieRequest)).status, 204);
    delete process.env.RV_CONTROLCENTER_ADMIN_USER_IDS;
    assert.equal((await access(request("", token))).status, 503);
    process.env.RV_CONTROLCENTER_ADMIN_USER_IDS = identity;
    assert.equal(queries, 0, "do not read report data until the verified administrator is authorized");

    const { current, previous } = npfPrices.adhd_test;
    const insert = await db.query(`insert into public.stripe_verified_payments values
      ('pi_1','cs_1','ch_1',array[$1::text],'adhd_test',3900,'sek',true,'2026-03-28 22:00Z','2026-03-28 22:58Z','stripe_event','2026-03-30 00:00Z','[]'),
      ('pi_2','cs_2','ch_2',array[$2::text],'adhd_test',7900,'sek',true,'2026-03-29 21:00Z','2026-03-29 22:10Z','stripe_event','2026-03-30 00:00Z',$3::jsonb),
      ('pi_3','cs_3','ch_3',array['price_usd'],'iq_test',1199,'usd',true,'2026-03-29 22:00Z','2026-03-29 22:20Z','stripe_event','2026-03-30 00:00Z','[]'),
      ('pi_4','cs_4','ch_4',array['price_test'],'unmapped',900,'sek',false,'2026-03-29 22:00Z','2026-03-29 23:00Z','stripe_event','2026-03-30 00:00Z','[]')`,
    [previous.priceId, current.priceId, JSON.stringify([{ id: "re_test", kind: "refund", status: "succeeded", amount_minor: 1200, currency: "sek", created_at: "2026-03-30T00:00:00Z" }])]);
    assert.equal(insert.affectedRows, 4);
    await db.exec(`insert into rv_first_party.daily_counts values
      ('2026-03-30', 'public_view', 'sv', 14), ('2026-03-30', 'test_start', 'sv', 20);
      insert into rv_first_party.traffic_daily values ('2026-03-30','home_sv','organic_search',15);
      insert into rv_first_party.test_funnel_daily values ('2026-03-30','sv',40,25,11);
      insert into rv_first_party.norway_ads_daily values ('2026-03-30','SEK',1234,100,6,'2026-03-31 13:15Z',false);
      insert into rv_first_party.site_day values ((now() at time zone 'Europe/Stockholm')::date, 'home_sv', 'email', 12, 8);
      insert into rv_conversion.weekly values ('2026-03-30','all','fixture-offer','fixture-paywall','audhd_test_no','nok',60,50,40,30,30,20,10,10,1234)`);
    await db.exec("set role rv_controlcenter_reader");
    await assert.rejects(db.query("select * from public.stripe_verified_payments"), { code: "42501" });
    const writable = await db.query("select has_table_privilege(current_user, 'rv_controlcenter.sales_daily', 'UPDATE') as allowed");
    assert.equal(writable.rows[0].allowed, false);
    await assert.rejects(db.query("update rv_controlcenter.sales_daily set orders=2"), { code: "55000" });
    const priceViewWrite = await db.query("select has_table_privilege(current_user, 'rv_controlcenter.price_sales_daily', 'INSERT,UPDATE,DELETE') as allowed");
    assert.equal(priceViewWrite.rows[0].allowed, false);
    const result = await GET(request("period=custom&from=2026-03-30&to=2026-03-30", token));
    const body = await result.json();
    assert.equal(result.status, 200, JSON.stringify(body));
    assert.equal(result.headers.get("cache-control"), "private, no-store");
    assert.deepEqual(body.period, { from: "2026-03-30", to: "2026-03-30" });
    assert.equal(body.comparison.from, "2026-03-29");
    assert.deepEqual(body.sales.map(row => [row.day, row.currency, row.gross]).sort(), [
      ["2026-03-30", "SEK", 7900], ["2026-03-30", "USD", 1199],
    ], "the prior payment is 28 March in Stockholm and outside both returned periods");
    assert.equal(body.adjustments[0].amount, 1200);
    assert.equal(body.prices[0].firstObserved, "2026-03-30");
    assert(!JSON.stringify(body).includes("pi_2"));
    assert(!JSON.stringify(body).includes(current.priceId));
    assert.deepEqual(body.testPriceSales.rows, [
      { day: "2026-03-30", product: "adhd_test", currency: "SEK", orders: 1, gross: 7900, version: "current" },
    ]);
    assert.equal(body.engagement, undefined, "sales must not wait for traffic");
    const fullSales = await (await GET(request("period=all", token))).json();
    const stalledTraffic = new Promise(resolve => { trafficStarted = resolve; });
    const pendingStatistics = GET(request("period=all&view=statistics", token));
    await stalledTraffic;
    try {
      const separateSales = await GET(request("period=all", token));
      assert.equal(separateSales.status, 200);
      assert.deepEqual((await separateSales.json()).sales, fullSales.sales);
    } finally { releaseTraffic(); trafficStarted = undefined; }
    const statistics = await pendingStatistics;
    assert.equal(statistics.status, 200);
    const fullReport = { ...fullSales, ...await statistics.json() };
    assert.deepEqual(fullReport.siteStatistics.traffic.map(row => [row.dimension, row.category, row.visits]).sort(),
      [["channel", "email", 8], ["landing", "home_sv", 8]]);
    assert.deepEqual(fullReport.engagement, [{ week: "2026-03-30", market: "sv", event: "public_view", count: 14 }]);
    assert.deepEqual(fullReport.traffic, [{ week: "2026-03-30", landing: "home_sv", channel: "organic_search", visits: 15 }]);
    assert.equal(fullReport.conversion, undefined);
    assert.deepEqual(fullReport.funnel, [{ week: "2026-03-30", market: "sv", started: 40, completed: 25, checkout: 11 }]);
    assert.deepEqual(fullReport.norwayAds, [{ day: "2026-03-30", currency: "SEK", spend: 1234, impressions: 100, clicks: 6,
      importedAt: "2026-03-31T13:15:00Z", partial: false }]);
    assert.deepEqual(fullReport.sales.map(row => row.gross).sort((a, b) => a - b), [1199, 3900, 7900]);
    assert.equal((await GET(request("period=custom&from=2026-02-30&to=2026-03-30", token))).status, 400);

    const { selectPeriods, stockholmDay, testSalesComparison, totals } = load(fromApp("kontrollcenter/report.ts"));
    assert.equal(stockholmDay(new Date("2026-03-29T22:00:00Z")), "2026-03-30");
    assert.equal(stockholmDay(new Date("2026-11-01T22:00:00Z")), "2026-11-01");
    assert.equal(selectPeriods(new URLSearchParams("period=7"), "2026-03-30", null).period.from, "2026-03-24");
    assert.deepEqual(totals(body.sales, body.adjustments, body.period, "SEK"), {
      orders: 1, gross: 7900, refunds: 1200, refundCount: 1, disputes: 0, average: 7900,
    });
    const compared = { ...fullReport, period: body.period, comparison: { from: "2026-03-28", to: "2026-03-28" } };
    const adhd = (version) => testSalesComparison(compared, "SEK", version).find(row => row.product === "adhd_test");
    assert.deepEqual(adhd("all").current, { orders: 1, gross: 7900 });
    assert.deepEqual(adhd("all").prior, { orders: 1, gross: 3900 });
    assert.deepEqual(adhd("previous").current, { orders: 0, gross: 0 });
    assert.deepEqual(adhd("previous").prior, { orders: 1, gross: 3900 });
    assert.deepEqual(adhd("current").prior, { orders: 0, gross: 0 });
    assert.deepEqual(testSalesComparison(compared, "USD", "current"), []);
    assert.equal(testSalesComparison(fullReport, "SEK", "all")[0].prior, null);
    Object.assign(process.env, { RV_CONVERSION_MODE: "sandbox", NORWAY_CHECKOUT_MODE: "test", VERCEL_ENV: "preview" });
    const withPilot = await (await GET(request("period=all&view=statistics", token))).json();
    assert.deepEqual(withPilot.conversion, [{ week: "2026-03-30", channel: "all", offer: "fixture-offer", paywall: "fixture-paywall",
      visits: 60, landings: 50, starts: 40, completions: 30, paywalls: 30, checkouts: 20, buyers: 10, orders: 10, gross: 1234 }]);
    assert.equal((await GET(request("period=all", "Bearer customer"))).status, 403);
  } finally {
    await db.close();
  }
});
