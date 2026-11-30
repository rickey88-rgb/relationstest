/* eslint-disable @typescript-eslint/no-require-imports -- isolated browser and PostgreSQL verification. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const { PGlite } = require("@electric-sql/pglite");
const createLoader = require("../../autism-test/test/test-loader.cjs");

test("first-party collection respects explicit consent and releases only private weekly aggregates", async () => {
  const db = new PGlite();
  const originalFetch = global.fetch;
  const stored = new Map([["rv_analytics_consent_v2", "granted"]]);
  const storage = {
    getItem: key => stored.get(key) ?? null,
    setItem: (key, value) => stored.set(key, value),
    removeItem: key => stored.delete(key),
    get length() { return stored.size; },
    key: index => [...stored.keys()][index] ?? null,
  };
  const origin = "https://example.test";
  const changePage = path => {
    global.window.location = new URL(origin + path);
  };
  process.env.NEXT_PUBLIC_RV_FIRST_PARTY_ANALYTICS = "1";
  process.env.NEXT_PUBLIC_RV_SCOPED_GA4_TAG_ID = "G-INDEPENDENT9";
  process.env.RV_FIRST_PARTY_DATABASE_URL = "postgres://rv_first_party_writer@isolated.example.test/postgres";

  const fromApp = name => path.resolve(__dirname, "../../", name);
  const migration = name => fs.readFileSync(path.resolve(__dirname, "../../../supabase/migrations", name), "utf8");
  const requests = [];
  const outsideBrowser = (body, extra = {}) => new Request(origin + "/api/intern-statistik", {
    method: "POST", body: JSON.stringify(body), headers: {
      "content-type": "application/json", "sec-fetch-site": "same-origin", origin,
      "x-rv-statistics-consent": "internal-v1", ...extra,
    },
  });
  const sql = (strings, ...params) => {
    const query = strings.reduce((result, part, index) => result + (index ? "$" + index : "") + part, "");
    return db.query(query, params);
  };

  try {
    await db.exec("create role anon; create role authenticated; create role rv_controlcenter_reader;");
    await db.exec(migration("202611300004_controlcenter_first_party_counts.sql"));
    global.localStorage = storage;
    global.window = { localStorage: storage, sessionStorage: storage, dispatchEvent() {} };
    global.document = { cookie: "", referrer: "https://example.test/sensitive-referrer" };
    const load = createLoader({ postgres: { default: () => sql } });
    const analytics = load(fromApp("_analytics/analytics.ts"));
    const funnel = load(fromApp("_analytics/testEvents.ts"));
    const { POST } = load(path.resolve(__dirname, "route.ts"));
    changePage("/no?a=secret&utm_campaign=personal-name#gclid-value");
    global.fetch = (url, options) => {
      requests.push([url, options]);
      return Promise.resolve(new Response(null, { status: 204 }));
    };
    assert.equal(analytics.scopedGa4Tag, null, "first-party consent may not activate a Google tag");
    analytics.pageView("/no");
    funnel.answerEvent("audhd_test_no", 1, 1, 2);
    assert.equal(requests.length, 0, "legacy Google consent does not grant internal analytics consent");
    analytics.setConsent("granted");
    analytics.pageView("/no");
    analytics.pageView("/no");
    changePage("/no/audhd-test/test#private-answer");
    analytics.pageView("/no/audhd-test/test");
    for (const number of [1, 1, 2, 2]) funnel.answerEvent("audhd_test_no", number, number, 2);
    let navigations = 0;
    funnel.checkoutEvent("audhd_test_no", () => { navigations += 1; });
    funnel.checkoutEvent("audhd_test_no", () => { navigations += 1; });
    assert.equal(navigations, 1);
    analytics.trackEvent("purchase", { transaction_id: "cs_fake", value: 199 });
    changePage("/no/hjernen-i-kryssild?token=private");
    analytics.pageView("/no/hjernen-i-kryssild");
    analytics.trackEvent("book_checkout_click", { product_name: "forbidden-product-name" });
    analytics.setConsent("denied");
    analytics.trackEvent("book_checkout_click", {});
    analytics.pageView("/no");
    assert.deepEqual(requests.map(([, options]) => JSON.parse(options.body)), [
      { event: "public_view", market: "no" }, { event: "test_start", market: "no" },
      { event: "test_complete", market: "no" }, { event: "test_checkout", market: "no" },
      { event: "book_view", market: "no" }, { event: "book_checkout", market: "no" },
    ]);
    assert(requests.every(([url, options]) => url === "/api/intern-statistik" &&
      options.credentials === "omit" && options.referrerPolicy === "no-referrer"));
    const valid = { event: "test_start", market: "no" };
    await db.exec("set role rv_first_party_writer");
    assert.equal((await POST(outsideBrowser(valid, { "x-rv-statistics-consent": "" }))).status, 403);
    assert.equal((await POST(outsideBrowser(valid, { origin: "https://other.test" }))).status, 403);
    assert.equal((await POST(outsideBrowser(valid, { origin: "null", "sec-fetch-site": "cross-site" }))).status, 403);
    for (const header of ["authorization", "cookie", "referer"]) {
      assert.equal((await POST(outsideBrowser(valid, { [header]: "synthetic-private-data" }))).status, 403);
    }
    assert.equal((await POST(outsideBrowser({ ...valid, product: "inferred-health" }))).status, 400);
    assert.equal((await POST(outsideBrowser({ ...valid, market: "x".repeat(200) }))).status, 400);
    assert.equal((await POST(outsideBrowser({ ...valid, event: "purchase" }))).status, 400);
    for (const [, options] of requests) {
      const body = JSON.parse(options.body);
      assert.equal((await POST(outsideBrowser(body, { origin: "null" }))).status, 204);
    }
    await assert.rejects(db.query("select * from rv_first_party.daily_counts"), { code: "42501" });
    await assert.rejects(db.query("select * from rv_first_party.closed_week_counts"), { code: "42501" });
    await db.exec(`reset role;
      insert into rv_first_party.daily_counts values
        ((now() at time zone 'Europe/Stockholm')::date - 7,'public_view','no',10),
        ((now() at time zone 'Europe/Stockholm')::date - 7,'test_start','no',9);
      set role rv_controlcenter_reader;`);
    const visible = await db.query("select event, count::int as count from rv_first_party.closed_week_counts");
    assert.deepEqual(visible.rows, [{ event: "public_view", count: 10 }]);
    await assert.rejects(db.query("select * from rv_first_party.daily_counts"), { code: "42501" });
    await assert.rejects(db.query("select rv_first_party.record_count('test_start','no')"), { code: "42501" });
  } finally {
    global.fetch = originalFetch;
    await db.close();
  }
});
