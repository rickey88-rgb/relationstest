/* eslint-disable @typescript-eslint/no-require-imports -- Node's CommonJS test harness loads the shared TypeScript models. */
const assert = require("node:assert/strict");
const test = require("node:test");
const path = require("node:path");
const load = require("../../autism-test/test/test-loader.cjs")();
const model = load(path.join(__dirname, "model.ts"));
const { templates, publicTemplate } = load(path.join(__dirname, "templates.ts"));
const { rooms, cleaningSchedule, defaultCleaning } = load(path.join(__dirname, "cleaning.ts"));
const { printSections } = load(path.join(__dirname, "printModel.ts"));

function withSchedule(schedule) {
  return { version: 1, activeId: schedule.id, schedules: [schedule] };
}

test("all 28 public templates build independent, editable and serializable schedules", () => {
  const counts = { week: 7, day: 7, clean: 3, routine: 11 };
  for (const [kind, entries] of Object.entries(templates)) {
    assert.equal(entries.length, counts[kind]);
    assert.equal(new Set(entries.map(({ id }) => id)).size, entries.length);
    for (const entry of entries) {
      assert.equal(publicTemplate(kind, entry.id), entry);
      assert.match(entry.id, /^[a-z0-9-]+$/);
      const schedule = entry.make();
      const second = entry.make();
      assert.equal(schedule.title, entry.title);
      assert.ok(schedule.items.length >= 3, entry.id);
      assert.notEqual(schedule.id, second.id);
      assert.notEqual(schedule.items[0].id, second.items[0].id);
      assert.deepEqual(model.readWorkspace(JSON.stringify(withSchedule(schedule)), kind), withSchedule(schedule));
      assert.equal(printSections(schedule).flatMap(({ rows }) => rows).length, schedule.items.length);
    }
    assert.equal(publicTemplate(kind, "private-activity"), undefined);
  }
});

test("a backup preserves private text as text, including full-size backups in a fresh browser", () => {
  const privateText = '<img src=x onerror="alert(1)"> åäö';
  const activity = model.activity({ title: privateText });
  const routine = { ...model.newSchedule("routine"), items: [activity], flow: "paused" };
  const backup = { version: 1, activeId: routine.id, schedules: [routine, ...Array.from({ length: 29 }, () => model.newSchedule("routine"))] };
  const verified = model.readWorkspace(JSON.stringify(backup), "routine");
  const restored = model.mergeBackup(model.emptyWorkspace("routine"), verified, "routine");
  assert.equal(restored.schedules.length, 30);
  const active = model.activeSchedule(restored);
  assert.equal(active.items[0].title, privateText);
  assert.equal(active.flow, "paused");
  assert.notEqual(active.id, routine.id);
  assert.notEqual(active.items[0].id, activity.id);
  assert.equal(model.mergeBackup(restored, verified, "routine"), restored);
});

test("invalid, incompatible and duplicate backup data is rejected", () => {
  const schedule = model.newSchedule("day");
  const row = model.activity({ title: "Paus", minutes: 5 });
  const input = withSchedule({ ...schedule, items: [row] });
  assert.throws(() => model.readWorkspace("{bad", "day"));
  assert.throws(() => model.readWorkspace(JSON.stringify(input), "week"));
  assert.throws(() => model.readWorkspace(JSON.stringify({ ...input, version: 2 }), "day"));
  assert.throws(() => model.readWorkspace(JSON.stringify(withSchedule({ ...schedule, items: [row, row] })), "day"));
  assert.throws(() => model.readWorkspace(JSON.stringify(withSchedule({ ...schedule, items: [{ ...row, start: "26:00" }] })), "day"));
});

test("time intervals, chronological view and move operations keep the expected order", () => {
  const early = model.activity({ title: "Frukost", start: "08:00", minutes: 15 });
  const late = model.activity({ title: "Läsning", start: "23:50", minutes: 20 });
  const pause = model.activity({ title: "Paus" });
  const schedule = { ...model.newSchedule("day"), items: [late, pause, early] };
  assert.deepEqual(model.orderedItems(schedule), [early, late, pause]);
  assert.equal(model.timeLabel(late), "23:50–00:10");
  assert.deepEqual(model.activityPair(schedule, 23 * 60 + 55), { current: late, next: pause });
  const moved = model.moveActivity(schedule, early.id, pause.id, true);
  assert.equal(moved.order, "manual");
  assert.deepEqual(moved.items, [late, pause, early]);
});

test("guided routines advance only when a step is marked or skipped", () => {
  const first = model.activity({ title: "Första" });
  const second = model.activity({ title: "Andra" });
  const ready = { ...model.newSchedule("routine"), items: [first, second], flow: "running" };
  assert.deepEqual(model.activityPair(ready), { current: first, next: second });
  const advanced = model.setStatus(ready, first.id, "skipped");
  assert.equal(advanced.flow, "running");
  assert.deepEqual(model.activityPair(advanced), { current: second, next: undefined });
  const completed = model.setStatus(advanced, second.id, "done");
  assert.equal(completed.flow, "finished");
  assert.equal(model.setStatus(completed, first.id, "todo").flow, "ready");
});

test("cleaning rules use selected rooms, stay within budget and optionally add breaks", () => {
  const selected = rooms.map(({ id }) => id);
  for (const scope of ["once", "weekly"]) {
    for (const energy of ["low", "medium", "high"]) {
      for (const minutes of [5, 20, 37, 180]) {
        const result = cleaningSchedule({ ...defaultCleaning, rooms: selected, energy, minutes, scope, ambition: 2 });
        assert.ok(result.items.length);
        for (const { id } of model.days) {
          const daily = result.items.filter(({ day }) => day === id);
          assert.ok(daily.reduce((sum, item) => sum + item.minutes, 0) <= minutes);
        }
        if (scope === "weekly") assert.equal(new Set(result.items.map(({ day }) => day)).size, selected.length);
      }
    }
  }
  const withBreaks = cleaningSchedule({ ...defaultCleaning, energy: "low", minutes: 35 });
  const withoutBreaks = cleaningSchedule({ ...defaultCleaning, energy: "low", minutes: 35, breaks: false });
  assert.ok(withBreaks.items.some(({ icon }) => icon === "pause"));
  assert.ok(withoutBreaks.items.every(({ icon }) => icon !== "pause"));
});
