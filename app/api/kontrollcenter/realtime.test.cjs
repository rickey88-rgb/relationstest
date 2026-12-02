/* eslint-disable @typescript-eslint/no-require-imports -- isolated database and HTTP check. */
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { resolve } = require("node:path");
const { test } = require("node:test");
const { PGlite } = require("@electric-sql/pglite");
const loadModule = require("../../autism-test/test/test-loader.cjs");

test("realtime only releases the rounded Stockholm-day total to the reporting role and admins", async () => {
  const db = new PGlite();
  const files = ["202611300004_controlcenter_first_party_counts", "202611300005_controlcenter_traffic_and_funnel",
    "202612010002_controlcenter_realtime_visits"];
  try {
    await db.exec("create role anon; create role authenticated; create role service_role; create role rv_controlcenter_reader");
    for (const file of files) await db.exec(readFileSync(resolve(__dirname, "../../../supabase/migrations", file + ".sql"), "utf8"));
    await db.exec(`insert into rv_first_party.traffic_daily values
      ((now() at time zone 'Europe/Stockholm')::date, 'home_sv', 'unknown', 9),
      ((now() at time zone 'Europe/Stockholm')::date, 'unknown', 'unknown', 27),
      ((now() at time zone 'Europe/Stockholm')::date - 1, 'home_no', 'unknown', 52)`);
    const read = async () => (await db.query("select minimum_visits::float8 from rv_first_party.today_public_visits")).rows;
    await db.exec("set role rv_controlcenter_reader");
    assert.deepEqual(await read(), [{ minimum_visits: null }]);
    await assert.rejects(db.query("select * from rv_first_party.traffic_daily"), { code: "42501" });
    for (const role of ["anon", "authenticated", "service_role", "rv_first_party_writer"]) {
      await db.exec("reset role; set role " + role);
      await assert.rejects(read(), { code: "42501" });
    }
    await db.exec(`reset role; insert into rv_first_party.traffic_daily
      values ((now() at time zone 'Europe/Stockholm')::date, 'book_index', 'email', 16);
      set role rv_controlcenter_reader`);
    assert.deepEqual(await read(), [{ minimum_visits: 20 }]);

    let access = "login";
    let reads = 0;
    const load = loadModule({
      "../../kontrollcenter/access.server": { controlcenterAccess: async () => access },
      "../../kontrollcenter/data.server": { readReport: async () => assert.fail("live must not reload the report"),
        readRealtimeVisits: async () => { reads++; return { minimumVisits: (await read())[0].minimum_visits,
          checkedAt: "2026-12-01T10:00:00.000Z" }; } },
    });
    const { GET } = load(resolve(__dirname, "route.ts"));
    const request = new Request("https://example.test/api/kontrollcenter?view=live");
    assert.equal((await GET(request)).status, 401);
    access = "denied";
    assert.equal((await GET(request)).status, 403);
    assert.equal(reads, 0);
    access = "allowed";
    const report = await GET(request);
    assert.equal(report.status, 200);
    assert.equal(report.headers.get("cache-control"), "private, no-store");
    assert.deepEqual(await report.json(), { live: { minimumVisits: 20, checkedAt: "2026-12-01T10:00:00.000Z" } });
  } finally { await db.close(); }
});
