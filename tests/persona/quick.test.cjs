/* eslint-disable @typescript-eslint/no-require-imports -- Node test runner with the project's TypeScript loader. */
const assert = require("node:assert/strict");
const test = require("node:test");
const path = require("node:path");
const loader = require("../../app/autism-test/test/test-loader.cjs");
const src = file => path.resolve(__dirname, "../..", file);
const load = loader();
const { questionsFor, reflectionsFor } = load(src("app/_personaQuick/reflection.ts"));
const quizzes = Object.values(load(src("content/persona-quick-tests.ts")));

test("Three original sets of twelve statements with balanced perspectives", () => {
  const items = new Set();
  for (const quiz of quizzes) {
    const questions = questionsFor(quiz);
    assert.equal(questions.length, 12);
    for (const q of questions) items.add(q.text);
    for (const topic of [0, 1, 2]) {
      const group = questions.filter(q => q.topic === topic);
      assert.equal(group.length, 4);
      assert.equal(group.filter(q => q.reverse).length, 2);
    }
  }
  assert.equal(items.size, 36);
});

for (const quiz of quizzes) {
  test(quiz.route + " reflects each topic independently, including mixed or flat answers", () => {
    const questions = questionsFor(quiz);
    for (const bands of [[0, 1, 2], [1, 2, 0], [2, 0, 1]]) {
      const answers = questions.map(q => q.reverse ? 4 - 2 * bands[q.topic] : 2 * bands[q.topic]);
      assert.deepEqual(reflectionsFor(quiz, answers), quiz.themes.map((t, i) => ({
        name: t.name, text: t.reflections[bands[i]],
      })));
    }
    for (const value of [0, 1, 2, 3, 4]) {
      const responses = Array(12).fill(value);
      responses[0] += value === 4 ? -1 : 1;
      assert.deepEqual(reflectionsFor(quiz, responses).map(r => r.text), quiz.themes.map(t => t.reflections[1]));
    }
    for (const invalid of [[], Array(11).fill(0), Array(12).fill(5), Array(12).fill(null), Array(12)]) {
      assert.throws(() => reflectionsFor(quiz, invalid));
    }
  });
}

test("Only approved aggregate milestones can follow a direct, consented visit to Persona", async t => {
  const counters = [];
  t.mock.method(global, "fetch", async (url, options) => {
    counters.push({ url, options });
    return { status: 204 };
  });
  let consent = "denied";
  const runtime = loader({ "./analytics": { productStatisticsPreference: () => consent } });
  const a = runtime(src("app/_analytics/firstParty.ts"));
  const events = runtime(src("app/_analytics/testEvents.ts"));
  const flush = () => new Promise(resolve => setImmediate(resolve));
  for (const source of a.personaQuickSources) {
    assert.equal(a.landingProduct(source.route), source.quiz);
    assert.equal(a.isPublicStatisticsPath(source.route), false);
    assert.equal(a.isProductMetricFor(source.quiz, "test_checkout"), false);
    for (const key of [source.quiz, source.referral]) {
      for (const event of ["answers", "score", "purchase", "free_result_view", "book_buy_click"]) {
        assert.equal(a.isProductMetricFor(key, event), false);
      }
    }
    events.clearProductMetricMemory();
    consent = "denied";
    counters.length = 0;
    events.recordProductLanding(source.quiz);
    events.recordProductProgress(source.quiz, 1, 12);
    assert.equal(counters.length, 0);
    consent = "granted";
    a.updatePersonaSource("/persona", source.route);
    events.recordProductLanding("persona_test");
    a.updatePersonaSource("/persona/test");
    for (let i = 1; i <= 120; i++) events.recordProductProgress("persona_test", i, 120);
    await flush();
    events.internalCheckoutEvent("persona_test");
    events.internalCheckoutEvent("persona_test");
    const milestones = () => counters.map(c => JSON.parse(c.options.body))
      .filter(c => c.product === source.referral).map(c => c.event);
    assert.deepEqual(milestones(), ["product_landing_view", "test_start", "test_complete", "test_checkout"]);
    a.updatePersonaSource("/big-five");
    a.updatePersonaSource("/persona");
    events.recordProductLanding("persona_test");
    assert.equal(milestones().length, 4);
    for (const { url, options } of counters) {
      assert.equal(url, "/api/intern-statistik");
      assert.equal(options.credentials, "omit");
      assert.equal(options.referrerPolicy, "no-referrer");
      assert.deepEqual(Object.keys(JSON.parse(options.body)).sort(), ["event", "product"]);
    }
  }
});
