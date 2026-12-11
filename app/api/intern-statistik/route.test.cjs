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
  const stored = new Map([["rv_internal_analytics_consent_v3", "granted"], ["rv_internal_test_statistics_v1", "granted"]]);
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
  const site = "internal-site-v4";
  const product = "internal-products-v2";
  const request = (body, version, additional = {}) => new Request(origin + "/api/intern-statistik", {
    method: "POST", body: JSON.stringify(body), headers: {
      "content-type": "application/json", "sec-fetch-site": "same-origin", origin,
      [consentHeader]: version, ...additional,
    },
  });
  const statistic = (event, key = "audhd_test_no") => ({ event, product: key });
  const npfProducts = ["audhd_test_no", "audhd_test", "adhd_test", "autism_test"];
  process.env.NEXT_PUBLIC_RV_FIRST_PARTY_ANALYTICS = "1";
  process.env.NEXT_PUBLIC_RV_TRAFFIC_CAMPAIGNS = JSON.stringify([{ key: "qa-promote", channel: "tiktok_promote" }]);
  process.env.RV_FIRST_PARTY_DATABASE_URL = "postgres://rv_first_party_writer@isolated.example.test/postgres";
  try {
    await db.exec("create role anon; create role authenticated; create role service_role; create role rv_controlcenter_reader");
    for (const name of ["202611300004_controlcenter_first_party_counts", "202611300005_controlcenter_traffic_and_funnel",
      "202612020001_controlcenter_aggregate_statistics", "202612100001_controlcenter_npf_freemium", "202612100002_controlcenter_statistics_audit"]) {
      await db.exec(readFileSync(resolve(__dirname, "../../../supabase/migrations", name + ".sql"), "utf8"));
    }
    global.localStorage = storage;
    global.window = { localStorage: storage, sessionStorage: storage, dispatchEvent() {},
      location: new URL(origin + "/no?utm_source=tiktok&utm_medium=promote&utm_campaign=qa-promote&private=value"),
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
    const { automaticStatisticsPrompt, isProductMetricFor, landingProduct, siteTraffic, visitAttribution } = load(resolve(__dirname, "../../_analytics/firstParty.ts"));
    const { BOOK_CATALOG } = load(resolve(__dirname, "../../_lib/bookCatalog.ts"));
    const { NORWEGIAN_BOOK } = load(resolve(__dirname, "../../_lib/norwegianBook.ts"));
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
    flow.freeResultEvent("audhd_test_no");
    flow.premiumOfferEvent("audhd_test_no");
    assert.equal(requests.length, 0, "previous consent cannot authorize the new collection");
    assert.equal(automaticStatisticsPrompt("/no/audhd-test"), true);
    for (const book of [...BOOK_CATALOG, NORWEGIAN_BOOK]) {
      const key = book.product ?? book.id.replaceAll("-", "_");
      assert.equal(landingProduct(book.path), key);
      assert.equal(isProductMetricFor(key, "book_checkout_start"), true);
      assert.equal(isProductMetricFor(key, "test_start"), false);
    }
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
    assert.equal(stored.get("rv_internal_analytics_consent_v3"), "denied");
    analytics.setProductStatisticsConsent("granted");
    for (const key of npfProducts) {
      assert.equal(flow.recordProductLanding(key), true);
      for (const n of [1, 1, 2, 3, 4, 4]) flow.answerEvent(key, n, n, 4);
      await new Promise(resolve => setImmediate(resolve));
      flow.freeResultEvent(key);
      flow.freeResultEvent(key);
      flow.premiumOfferEvent(key);
      flow.internalCheckoutEvent(key);
      flow.premiumOfferEvent(key);
      flow.internalCheckoutEvent(key);
    }
    flow.paywallEvent("iq_test");
    flow.paywallEvent("iq_test");
    flow.internalCheckoutEvent("iq_test");
    const book = landingProduct("/no/hjernen-i-kryssild");
    assert.equal(book, "hjernen_i_kryssild");
    flow.recordProductLanding(book);
    flow.bookCheckoutEvent(book);
    flow.bookCheckoutEvent(book);
    await new Promise(resolve => setImmediate(resolve));
    analytics.setProductStatisticsConsent("denied");
    assert.equal(stored.get("rv_internal_test_statistics_v1"), "denied");
    flow.answerEvent("adhd_test", 1, 1, 2);
    flow.freeResultEvent("adhd_test");
    flow.internalCheckoutEvent("adhd_test");
    assert.equal(stored.has("rv_internal_tab_v4"), false);
    assert.deepEqual(requests.map(options => JSON.parse(options.body)), [
      { event: "site_view", landing: "home_no", channel: "tiktok_promote", campaign: "qa-promote" },
      ...npfProducts.flatMap(key => ["product_landing_view", "test_start", "test_progress_25", "test_progress_50", "test_progress_75",
        "test_complete", "free_result_view", "premium_offer_view", "test_checkout"].map(event => statistic(event, key))),
      statistic("paywall_view", "iq_test"), statistic("test_checkout", "iq_test"),
      statistic("product_landing_view", book), statistic("book_checkout_start", book),
    ]);
    assert.equal(visitAttribution(new URL(origin + "/no?utm_source=google&utm_medium=cpc"), "https://checkout.stripe.com/session", true).channel, "unknown");
    for (const [query, referrer, channel] of [
      ["", "https://www.google.no/search?q=synthetic", "google_organic"],
      ["?gclid=synthetic", "", "google_ads"],
      ["?utm_source=google&utm_medium=cpc", "", "google_ads"],
      ["", "https://vm.tiktok.com/path", "tiktok_organic"],
      ["?utm_source=tiktok&utm_medium=promote", "", "tiktok_promote"],
      ["?utm_source=tiktok&utm_medium=paid_social", "", "social"],
      ["?ttclid=synthetic", "", "unknown"],
      ["", "https://l.instagram.com/hidden", "instagram"],
      ["", "https://m.facebook.com/hidden", "facebook"],
      ["", "https://another.example/hidden", "referral"],
      ["?utm_source=direct&utm_medium=none", "", "direct"],
      ["", "", "unknown"],
      ["?utm_source=google&utm_medium=cpc", "https://checkout.stripe.com/private", "unknown"],
    ]) assert.deepEqual(siteTraffic(new URL(origin + "/no" + query), referrer), { channel });
    assert.deepEqual(siteTraffic(new URL(origin + "/?utm_source=google&utm_medium=cpc&utm_campaign=qa-promote"), ""), { channel: "google_ads" });

    await db.exec("set role rv_first_party_writer");
    for (const options of requests) {
      assert.equal((await POST(request(JSON.parse(options.body), options.headers["X-RV-Statistics-Consent"]))).status, 204);
    }
    assert.equal((await POST(request(statistic("test_start"), site))).status, 400);
    assert.equal((await POST(request({ event: "site_view" }, product))).status, 400);
    assert.equal((await POST(request(statistic("test_start"), "internal-v2"))).status, 403);
    assert.equal((await POST(request(statistic("test_start", "__proto__"), product))).status, 400);
    assert.equal((await POST(request(statistic("test_progress_25"), "internal-tests-v1"))).status, 403);
    assert.equal((await POST(request(statistic("test_complete", book), product))).status, 400);
    assert.equal((await POST(request(statistic("book_checkout_start"), product))).status, 400);
    assert.equal((await POST(request(statistic("purchase"), product))).status, 400);
    assert.equal((await POST(request(statistic("free_result_view", "iq_test"), product))).status, 400);
    assert.equal((await POST(request(statistic("premium_offer_view", "iq_test"), product))).status, 400);
    assert.equal((await POST(request(statistic("test_checkout", "red_flags_quickcheck"), product))).status, 400);
    assert.equal((await POST(request(statistic("free_result_view", "healthy_relationship_test"), product))).status, 204);
    assert.equal((await POST(request({ ...statistic("free_result_view"), scores: [100, 50] }, product))).status, 400);
    assert.equal((await POST(request({ ...statistic("test_start"), flow: "unique-id" }, product))).status, 400);
    assert.equal((await POST(request({ ...statistic("test_start"), answer: "pretend-private" }, product))).status, 400);
    assert.equal((await POST(request({ event: "site_view", landing: "unknown", channel: "email" }, site))).status, 400);
    assert.equal((await POST(request({ event: "site_view", path: "/test" }, site))).status, 400);
    assert.equal((await POST(request({ event: "site_view", landing: "home_no", channel: "tiktok_promote", campaign: "not-approved" }, site))).status, 400);
    assert.equal((await POST(request({ event: "site_view", landing: "home_no", channel: "tiktok_promote", campaign: "qa-promote" }, "internal-site-v3"))).status, 403);
    for (const additional of [{ origin: "https://other.example" }, { "sec-fetch-site": "cross-site" },
      { referer: origin }, { cookie: "session=private" }, { authorization: "Bearer mock" }]) {
      assert.equal((await POST(request(statistic("test_start"), product, additional))).status, 403);
    }
    await assert.rejects(db.query("select * from rv_first_party.site_live"), { code: "42501" });
    await assert.rejects(db.query("select * from rv_first_party.product_day"), { code: "42501" });
    await assert.rejects(db.query("select rv_first_party.record_test_step(repeat('a',64),1,'sv')"), { code: "42501" });

    await db.exec("reset role");
    assert.deepEqual((await db.query("select views::int, visits::int from rv_first_party.site_days")).rows, [{ views: 1, visits: 1 }]);
    assert.deepEqual((await db.query("select campaign, visits::int from rv_first_party.site_campaign_day")).rows, [{ campaign: "qa-promote", visits: 1 }]);
    assert.equal((await db.query("select count(*)::int from rv_first_party.product_day")).rows[0].count, 41);
    assert.equal((await db.query("select count(*)::int from rv_first_party.test_flow_receipts")).rows[0].count, 0);
    await db.exec(`
      insert into rv_first_party.site_day values ((now() at time zone 'Europe/Stockholm')::date, 'home_sv', 'email', 12, 12);
      insert into rv_first_party.site_campaign_day values
        ((now() at time zone 'Europe/Stockholm')::date, 'visible-campaign', 10),
        ((now() at time zone 'Europe/Stockholm')::date - 366, 'aged-campaign', 20);
      insert into rv_first_party.site_minute values (date_trunc('minute', now()) - interval '12 minutes', 25, 16),
        (date_trunc('minute', now()) - interval '40 minutes', 15, 11),
        (date_trunc('minute', now()) - interval '3 days', 100, 100);
      insert into rv_first_party.product_day values
        ((now() at time zone 'Europe/Stockholm')::date - 7, 'adhd_test', 'test_start', 30),
        ((now() at time zone 'Europe/Stockholm')::date - 7, 'adhd_test', 'test_complete', 9),
        ((now() at time zone 'Europe/Stockholm')::date - 7, 'adhd_test', 'free_result_view', 10),
        ((now() at time zone 'Europe/Stockholm')::date - 7, 'adhd_test', 'premium_offer_view', 9),
        ((now() at time zone 'Europe/Stockholm')::date - 366, 'adhd_test', 'test_start', 20);
      select rv_first_party.purge_expired();
    `);
    assert.equal((await db.query("select count(*)::int from rv_first_party.site_minute")).rows[0].count, 3);
    assert.equal((await db.query("select count(*)::int from rv_first_party.product_day")).rows[0].count, 45);
    await db.exec("set role rv_controlcenter_reader");
    assert.deepEqual((await db.query("select window_minutes, minimum_views::int, minimum_visits::int from rv_first_party.site_live order by window_minutes")).rows,
      [{ window_minutes: 5, minimum_views: 0, minimum_visits: 0 }, { window_minutes: 15, minimum_views: 25, minimum_visits: 15 },
        { window_minutes: 30, minimum_views: 25, minimum_visits: 15 }, { window_minutes: 60, minimum_views: 40, minimum_visits: 25 }]);
    assert.deepEqual((await db.query("select product, metric, total::int from rv_first_party.product_weeks order by metric")).rows,
      [{ product: "adhd_test", metric: "free_result_view", total: 10 }, { product: "adhd_test", metric: "test_start", total: 30 }]);
    assert.equal((await db.query("select category from rv_first_party.site_traffic where dimension='channel'")).rows[0].category, "email");
    assert.deepEqual((await db.query("select category from rv_first_party.site_traffic where dimension='campaign'")).rows, [{ category: "visible-campaign" }]);
    await assert.rejects(db.query("select * from rv_first_party.site_campaign_day"), { code: "42501" });
    await assert.rejects(db.query("select * from rv_first_party.product_day"), { code: "42501" });
    await assert.rejects(db.query("select rv_first_party.record_site_view(null,null)"), { code: "42501" });
  } finally {
    global.fetch = originalFetch;
    await db.close();
  }
});
