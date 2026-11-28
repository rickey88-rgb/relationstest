
/* eslint-disable @typescript-eslint/no-require-imports -- Node regression tests for voice cadence and language. */
const assert = require("node:assert/strict");
const test = require("node:test");
const path = require("node:path");
const load = require("../../autism-test/test/test-loader.cjs")();
const { checkpointCrossed, encouragement, remainingMessage, transitionMessage, voiceCheckpoints } =
  load(path.join(__dirname, "voiceMessages.ts"));
const { ready, start, MINUTE, SECOND } = load(path.join(__dirname, "countdown.ts"));

test("keeps brief countdowns quiet and scales longer ones by frequency", () => {
  for (const mode of ["sparse", "balanced", "frequent"]) {
    assert.deepEqual(voiceCheckpoints(59 * SECOND, mode), []);
    assert.ok(voiceCheckpoints(100 * SECOND, mode).length <= 1);
    const hour = voiceCheckpoints(60 * MINUTE, mode);
    assert.ok(hour.every((point, index) => point > (hour[index - 1] ?? 0) && point < 60 * MINUTE));
  }
  assert.deepEqual(["sparse", "balanced", "frequent"].map(mode => voiceCheckpoints(15 * MINUTE, mode).length), [2, 4, 6]);
});

test("skips stale milestones after missed ticks or without an active sample", () => {
  assert.equal(checkpointCrossed([60_000, 120_000], { now: 100, elapsed: 59_900 }, { now: 240, elapsed: 60_040 }), 0);
  assert.equal(checkpointCrossed([60_000], { now: 100, elapsed: 59_900 }, { now: 75_000, elapsed: 120_000 }), -1);
  assert.equal(checkpointCrossed([60_000], null, { now: 240, elapsed: 60_040 }), -1);
  assert.equal(checkpointCrossed([60_000], { now: 240, elapsed: 60_040 }, { now: 400, elapsed: 60_200 }), -1);
});

test("speaks Swedish amounts and identifies the relevant phase", () => {
  assert.equal(remainingMessage(1000, null), "Det är en sekund kvar.");
  assert.equal(remainingMessage(MINUTE + 1, "focus"), "Det är en minut och en sekund kvar av fokuspasset.");
  assert.equal(remainingMessage(2 * MINUTE + 12 * SECOND, "long"), "Det är 2 minuter och 12 sekunder kvar av pausen.");
  assert.equal(transitionMessage("focus", ready(MINUTE, "short")), "Fokuspasset är klart. En kort paus är redo när du vill.");
  assert.equal(transitionMessage("focus", start(ready(MINUTE, "long"), 0)), "Fokuspasset är klart. En lång paus har börjat.");
  assert.equal(transitionMessage("short", start(ready(MINUTE, "focus"), 0)), "Pausen är slut. Nästa fokuspass har börjat.");
  assert.equal(transitionMessage(null, ready(MINUTE)), "Tiden är slut.");
});

test("provides at least thirty distinct encouragements without replaying any", () => {
  const heard = new Set();
  for (const phase of [null, "focus", "short"]) {
    for (let index = 0; index < 12; index++) {
      const message = encouragement(phase, heard, () => 0);
      assert.ok(message, "A fresh phrase is available");
      assert.equal(heard.has(message), false);
      heard.add(message);
    }
  }
  assert.equal(heard.size, 36);
  assert.equal(encouragement("long", heard, () => 0), undefined);
});
