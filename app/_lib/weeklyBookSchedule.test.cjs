/* eslint-disable @typescript-eslint/no-require-imports -- Node regression tests for the schedule and catalogue eligibility. */
const assert = require("node:assert/strict");
const path = require("node:path");
const test = require("node:test");
const createLoader = require("../autism-test/test/test-loader.cjs");
const { rotateWeeklyBook, stockholmWeek } = require("./weeklyBookSchedule.ts");

const books = ["thinking", "lite", "audhd", "adhd", "autism", "steinler"].map(id => ({ id }));
const pick = (date, options, active = books) => rotateWeeklyBook(active, new Date(date), options).book?.id;

test("changes at 00:00 on a Stockholm Monday, starting with the requested book", () => {
  assert.equal(pick("2026-11-29T20:15:00Z"), "thinking");
  assert.equal(pick("2026-11-29T23:00:00Z"), "thinking");
  assert.equal(pick("2026-12-06T22:59:59.999Z"), "thinking");
  assert.equal(pick("2026-12-06T23:00:00.000Z"), "lite");
  assert.equal(pick("2026-12-07T01:00:00+02:00"), "lite");
  assert.equal(pick("2026-12-06T18:00:00-05:00"), "lite");
});

test("visits every active book once per cycle without resetting at New Year", () => {
  const expected = books.map(({ id }) => id);
  const firstWeek = Date.parse("2026-11-30T09:00:00Z");
  const seen = Array.from({ length: 12 }, (_, i) => pick(firstWeek + i * 604_800_000));
  assert.deepEqual(seen, [...expected, ...expected]);
  assert.equal(stockholmWeek(new Date("2027-01-01T00:15:00Z")).key, "2026-12-28");
  assert.equal(stockholmWeek(new Date("2027-01-03T23:00:00Z")).key, "2027-01-04");
});

test("uses local calendar dates across both daylight-saving transitions", () => {
  const spring = stockholmWeek(new Date("2027-03-28T21:59:59.999Z"));
  assert.equal(spring.key, "2027-03-22");
  assert.equal(spring.nextMonday, Date.parse("2027-03-28T22:00:00Z"));
  assert.equal(stockholmWeek(new Date(spring.nextMonday)).key, "2027-03-29");
  const autumn = stockholmWeek(new Date("2027-10-31T22:59:59.999Z"));
  assert.equal(autumn.key, "2027-10-25");
  assert.equal(autumn.nextMonday, Date.parse("2027-10-31T23:00:00Z"));
  assert.equal(stockholmWeek(new Date(autumn.nextMonday)).key, "2027-11-01");
});

test("accepts a one-week override for an active book and ignores invalid options", () => {
  const week = "2026-12-07T08:00:00Z";
  assert.equal(pick(week, { override: "2026-12-07=autism" }), "autism");
  assert.equal(pick("2026-12-14T08:00:00Z", { override: "2026-12-07=autism" }), "audhd");
  assert.equal(pick(week, { override: "2026-12-07=missing" }), "lite");
  assert.equal(pick(week, { override: "2026-12-08=autism" }), "lite");
  assert.equal(pick(week, { start: "2026-12-06" }), "lite");
  assert.equal(pick(week, { start: "2026-12-07" }), "thinking");
  assert.equal(pick(week, {}, []), undefined);
});

test("the homepage honours checkout availability and reuses the public catalogue data", t => {
  const enabled = new Set(["thinking", "lite", "steinler"]);
  const load = createLoader({
    "./overthinkingBook.server": {
      bookCheckoutEnabled: (edition = "thinking") => enabled.has(edition),
      liteAutismEdition: "lite",
      steinlerEdition: "steinler",
    },
    "./featureFlags": { ADHD_DELUXE_SALE_ENABLED: false, AUTISM_BOOK_SALE_ENABLED: true },
  });
  const { weeklyBook } = load(path.join(__dirname, "weeklyBook.server.ts"));
  const { THINKING_CATALOG_BOOK: first } = load(path.join(__dirname, "bookCatalog.ts"));
  const now = new Date("2026-11-30T10:00:00Z");
  const original = new Map(["WEEKLY_BOOK_OVERRIDE", "WEEKLY_BOOK_ROTATION_START", "WEEKLY_BOOK_VISUAL_PREVIEW", "VERCEL_ENV"]
    .map(key => [key, process.env[key]]));
  t.after(() => original.forEach((value,key) => {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }));
  for (const key of original.keys()) delete process.env[key];

  const card = weeklyBook(now);
  assert.equal(card.id, first.id);
  assert.equal(card.path, first.path);
  assert.equal(card.price, first.price);
  assert.equal(card.image.src, first.cover);
  assert.equal(card.productId, first.product);
  assert.equal(card.reasons.length, 3);
  assert.match(card.reasons[0], /14-dagarsplan/);

  process.env.WEEKLY_BOOK_OVERRIDE = "2026-11-30=adhd-deluxe";
  assert.equal(weeklyBook(now).id, first.id);
  enabled.delete("thinking");
  assert.equal(weeklyBook(now).id, "lite-autism-har-val-ingen-dott-av");
  process.env.WEEKLY_BOOK_VISUAL_PREVIEW = first.id;
  process.env.VERCEL_ENV = "production";
  assert.notEqual(weeklyBook(now).id, first.id);
  process.env.VERCEL_ENV = "preview";
  assert.equal(weeklyBook(now).id, first.id);
});
