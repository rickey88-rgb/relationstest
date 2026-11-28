
/* eslint-disable @typescript-eslint/no-require-imports -- Node regression tests for the timer model. */
const assert = require("node:assert/strict");
const test = require("node:test");
const { SECOND, MINUTE, ready, start, pause, finish, extendBreak, remainingAt, formatTime } = require("./countdown.ts");

const schedule = { focusMinutes: 10, shortMinutes: 3, longMinutes: 15, autoBreaks: false, autoFocus: false };

test("counts down against the deadline even when ticks are missed", () => {
  const session = start(ready(MINUTE), 10_000);
  assert.equal(remainingAt(session, 63_000), 7_000);
  assert.equal(remainingAt(session, 160_000), 0);
  assert.equal(remainingAt(finish(session, schedule, 160_000), 160_000), 0);
});

test("pauses precisely and starts again from the remaining time", () => {
  const session = start(ready(10 * SECOND), 10_000);
  const paused = pause(session, 12_350);
  assert.equal(remainingAt(paused, 13_000), 7_650);
  const resumed = start(paused, 21_000);
  assert.equal(remainingAt(resumed, 22_650), 6_000);
  assert.equal(remainingAt(resumed, 28_650), 0);
});

test("advances to a long break on the fourth completed focus pass", () => {
  for (const completedFocus of [0, 1, 2, 3]) {
    const session = start(ready(10 * MINUTE, "focus", completedFocus), 0);
    const next = finish(session, schedule, 10 * MINUTE);
    assert.equal(next.completedFocus, completedFocus + 1);
    assert.equal(next.phase, completedFocus === 3 ? "long" : "short");
    assert.equal(next.clock.status, "ready");
    assert.equal(next.totalMs, (completedFocus === 3 ? 15 : 3) * MINUTE);
  }
});

test("starts the next interval at the observed transition after long suspension", () => {
  const session = start(ready(10 * MINUTE, "focus"), 0);
  const wake = 60 * MINUTE;
  const next = finish(session, { ...schedule, autoBreaks: true }, wake);
  assert.equal(next.phase, "short");
  assert.equal(next.completedFocus, 1);
  assert.equal(next.clock.status, "running");
  assert.equal(remainingAt(next, wake), 3 * MINUTE);
  const focus = finish(next, { ...schedule, autoFocus: true }, wake + 3 * MINUTE);
  assert.equal(focus.phase, "focus");
  assert.equal(focus.clock.status, "running");
  assert.equal(focus.completedFocus, 1);
});

test("extends ready, paused and running breaks by the same amount", () => {
  const idle = ready(3 * MINUTE, "short");
  const running = start(idle, 0);
  const paused = pause(running, 20_000);
  for (const session of [idle, paused, running]) {
    const next = extendBreak(session);
    assert.equal(next.clock.status, session.clock.status);
    assert.equal(next.totalMs, 4 * MINUTE);
    assert.equal(remainingAt(next, 20_000) - remainingAt(session, 20_000), MINUTE);
  }
});

test("shows one second until the deadline and formats times over an hour", () => {
  assert.equal(formatTime(1), "00:01");
  assert.equal(formatTime(0), "00:00");
  assert.equal(formatTime(60 * MINUTE + SECOND), "1:00:01");
});
