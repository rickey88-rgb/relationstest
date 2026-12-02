/* eslint-disable @typescript-eslint/no-require-imports -- isolated browser and PostgreSQL verification. */
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { resolve } = require("node:path");
const { test } = require("node:test");
const { PGlite } = require("@electric-sql/pglite");
const createLoader = require("../../autism-test/test/test-loader.cjs");

test("separate consent, minimal inputs, aggregate counts and restricted reporting", async () => {
  const db = new PGlite();
  const originalFetch = global.fetch;
  const stored = new Map([["rv_internal_analytics_consent_v2", "granted"]]);
  const storage = {
    getItem: key => stored.get(key) ?? null,
    setItem: (key, value) => stored.set(key, value),
    removeItem: key => stored.delete(key),
    get length() { return stored.size; },
    key: index => [...stored.keys()][index],
  };
  const origin = "https://example.test";
  const requests = [];
  const consentHeader = "x-rv-statistics-consent";
  const site = "internal-site-v3";
  const product = "internal-tests-v1";
  const request = (body, version, additional = {}) => new Request(origin + "/api/intern-statistik", {
    method: "POST", body: JSON.stringify(body), headers: {
      "content-type": "application/json", "sec-fetch-site": "same-origin", origin,
      [consentHeader]: version, ...additional,
    },
  });
  const statistic = (event, key = "audhd_test_no") => ({ event, product: key });
  process.env.NEXT_PUBLIC_RV_FIRST_PARTY_ANALYTICS = "1";
  process.env.RV_FIRST_PARTY_DATABASE_URL = "postgres://rv_first_party_writer@isolated.example.test/postgres";
  try {
    await db.exec("create role anon; create role authenticated; create role service_role; create role rv_controlcenter_reader");
    for (const name of ["202611300004_controlcenter_first_party_counts", "202611300005_controlcenter_traffic_and_funnel",
      "202612020001_controlcenter_aggregate_statistics"]) {
      await db.exec(readFileSync(resolve(__dirname, "../../../supabase/migrations", name + ".sql"), "utf8"));
    }
    global.localStorage = storage;
    global.window = { localStorage: storage, sessionStorage: storage, dispatchEvent() {},
      location: new URL(origin + "/no?utm_source=google&utm_medium=cpc&private=value"),
      performance: { timeOrigin: Date.now(), getEntriesByType: () => [{ name: origin + "/no" }] },
    };
    global.document = { cookie: "", referrer: "" };
    const sql = async (strings, ...params) => {
      const query = strings.reduce((result, part, index) => result + (index ? "$" + index : "") + part, "");
      return (await db.query(query, params)).rows;
    };
    const load = createLoader({ postgres: { default: () => sql } });
    const analytics = load(resolve(__dirname, "../../_analytics/analytics.ts"));
    const flow = load(resolve(__dirname, "../../_analytics/testEvents.ts"));
    const { automaticStatisticsPrompt, visitAttribution } = load(resolve(__dirname, "../../_analytics/firstParty.ts"));
    const { POST } = load(resolve(__dirname, "route.ts"));
    global.fetch = (url, options) => {
      requests.push(options);
      assert.equal(url, "/api/intern-statistik");
      assert.equal(options.credentials, "omit");
      assert.equal(options.referrerPolicy, "no-referrer");
      return Promise.resolve(new Response(null, { status: 204 }));
    };
    analytics.pageView("/no");
    flow.answerEvent("audhd_test_no", 1, 1, 2);
    assert.equal(requests.length, 0, "previous consent cannot authorize the new collection");
    assert.equal(automaticStatisticsPrompt("/no/audhd-test"), true);
    for (const p of ["/test", "/no/audhd-test/test", "/persona/test", "/persona-v61", "/ar-min-relation-sund",
      "/roda-flaggor-relation-test", "/mina-sidor", "/logga-in", "/audhd-bok/tack/klart"]) {
      assert.equal(automaticStatisticsPrompt(p), false, p);
    }
    analytics.setConsent("granted");
    analytics.pageView("/no");
    analytics.pageView("/no");
    flow.answerEvent("audhd_test_no", 1, 1, 2);
    analytics.pageView("/logga-in");
    analytics.pageView("/mina-sidor/analyser/private-id");
    analytics.pageView("/no/audhd-test/test");
    analytics.setConsent("denied");
    analytics.setProductStatisticsConsent("granted");
    for (const n of [1, 1, 2, 2]) flow.answerEvent("audhd_test_no", n, n, 2);
    flow.paywallEvent("audhd_test_no");
    flow.paywallEvent("audhd_test_no");
    flow.internalCheckoutEvent("audhd_test_no");
    await new Promise(resolve => setImmediate(resolve));
    analytics.setProductStatisticsConsent("denied");
    flow.answerEvent("adhd_test", 1, 1, 2);
    assert.equal(stored.has("rv_internal_tab_v3"), false);
    assert.deepEqual(requests.map(options => JSON.parse(options.body)), [
      { event: "site_view", landing: "home_no", channel: "paid_search" }, { event: "site_view" },
      statistic("test_start"), statistic("paywall_view"), statistic("test_complete"), statistic("test_checkout"),
    ]);
    assert.equal(visitAttribution(new URL(origin + "/no?utm_source=google&utm_medium=cpc"), "https://checkout.stripe.com/session", true).channel, "unknown");

    await db.exec("set role rv_first_party_writer");
    for (const options of requests) {
      assert.equal((await POST(request(JSON.parse(options.body), options.headers["X-RV-Statistics-Consent"]))).status, 204);
    }
    assert.equal((await POST(request(statistic("test_start"), site))).status, 400);
    assert.equal((await POST(request({ event: "site_view" }, product))).status, 400);
    assert.equal((await POST(request(statistic("test_start"), "internal-v2"))).status, 403);
    assert.equal((await POST(request(statistic("test_start", "__proto__"), product))).status, 400);
    assert.equal((await POST(request(statistic("purchase"), product))).status, 400);
    assert.equal((await POST(request({ ...statistic("test_start"), flow: "unique-id" }, product))).status, 400);
    assert.equal((await POST(request({ ...statistic("test_start"), answer: "pretend-private" }, product))).status, 400);
    assert.equal((await POST(request({ event: "site_view", landing: "unknown", channel: "email" }, site))).status, 400);
    assert.equal((await POST(request({ event: "site_view", path: "/test" }, site))).status, 400);
    for (const additional of [{ origin: "https://other.example" }, { "sec-fetch-site": "cross-site" },
      { referer: origin }, { cookie: "session=private" }, { authorization: "Bearer mock" }]) {
      assert.equal((await POST(request(statistic("test_start"), product, additional))).status, 403);
    }
    await assert.rejects(db.query("select * from rv_first_party.site_live"), { code: "42501" });
    await assert.rejects(db.query("select * from rv_first_party.product_day"), { code: "42501" });
    await assert.rejects(db.query("select rv_first_party.record_test_step(repeat('a',64),1,'sv')"), { code: "42501" });

    await db.exec("reset role");
    assert.deepEqual((await db.query("select views::int, visits::int from rv_first_party.site_days")).rows, [{ views: 2, visits: 1 }]);
    assert.equal((await db.query("select count(*)::int from rv_first_party.product_day")).rows[0].count, 4);
    assert.equal((await db.query("select count(*)::int from rv_first_party.test_flow_receipts")).rows[0].count, 0);
    await db.exec(`
      insert into rv_first_party.site_day values ((now() at time zone 'Europe/Stockholm')::date, 'home_sv', 'email', 12, 12);
      insert into rv_first_party.site_minute values (date_trunc('minute', now()) - interval '12 minutes', 25, 16),
        (date_trunc('minute', now()) - interval '40 minutes', 15, 11),
        (date_trunc('minute', now()) - interval '3 days', 100, 100);
      insert into rv_first_party.product_day values
        ((now() at time zone 'Europe/Stockholm')::date - 7, 'adhd_test', 'test_start', 30),
        ((now() at time zone 'Europe/Stockholm')::date - 7, 'adhd_test', 'test_complete', 9),
        ((now() at time zone 'Europe/Stockholm')::date - 366, 'adhd_test', 'test_start', 20);
      select rv_first_party.purge_expired();
    `);
    assert.equal((await db.query("select count(*)::int from rv_first_party.site_minute")).rows[0].count, 3);
    assert.equal((await db.query("select count(*)::int from rv_first_party.product_day")).rows[0].count, 6);
    await db.exec("set role rv_controlcenter_reader");
    assert.deepEqual((await db.query("select window_minutes, minimum_views::int, minimum_visits::int from rv_first_party.site_live order by window_minutes")).rows,
      [{ window_minutes: 5, minimum_views: 0, minimum_visits: 0 }, { window_minutes: 15, minimum_views: 25, minimum_visits: 15 },
        { window_minutes: 30, minimum_views: 25, minimum_visits: 15 }, { window_minutes: 60, minimum_views: 40, minimum_visits: 25 }]);
    assert.deepEqual((await db.query("select product, metric, total::int from rv_first_party.product_weeks")).rows,
      [{ product: "adhd_test", metric: "test_start", total: 30 }]);
    assert.equal((await db.query("select category from rv_first_party.site_traffic where dimension='channel'")).rows[0].category, "email");
    await assert.rejects(db.query("select * from rv_first_party.product_day"), { code: "42501" });
    await assert.rejects(db.query("select rv_first_party.record_site_view(null,null)"), { code: "42501" });
  } finally {
    global.fetch = originalFetch;
    await db.close();
  }
});
