export type PlannerKind = "week" | "day" | "clean" | "routine";
export const plannerNames: Record<PlannerKind, string> = { week: "Veckoschema", day: "Dagsschema", clean: "Städschema", routine: "Rutinschema" };
export const days = [
  { id: "mon", name: "Måndag", short: "Mån" }, { id: "tue", name: "Tisdag", short: "Tis" },
  { id: "wed", name: "Onsdag", short: "Ons" }, { id: "thu", name: "Torsdag", short: "Tor" },
  { id: "fri", name: "Fredag", short: "Fre" }, { id: "sat", name: "Lördag", short: "Lör" },
  { id: "sun", name: "Söndag", short: "Sön" },
] as const;
export const parts = [
  { id: "morning", label: "Morgon" }, { id: "forenoon", label: "Förmiddag" },
  { id: "afternoon", label: "Eftermiddag" }, { id: "evening", label: "Kväll" },
] as const;
export const colors = [
  { id: "sage", label: "Salvia", ink: "#38675a", paper: "#e4f0eb" },
  { id: "blue", label: "Hav", ink: "#305d76", paper: "#e4eef6" },
  { id: "sand", label: "Sand", ink: "#835527", paper: "#f5ebdb" },
  { id: "violet", label: "Lavendel", ink: "#5b4a7a", paper: "#eee8f6" },
  { id: "rose", label: "Lera", ink: "#8b4b4c", paper: "#f6e8e6" },
] as const;
export const activityIcons = [
  { id: "list", label: "Uppgift" }, { id: "sun", label: "Morgon" }, { id: "moon", label: "Kväll" },
  { id: "meal", label: "Måltid" }, { id: "book", label: "Läsning" }, { id: "work", label: "Arbete" },
  { id: "house", label: "Hem" }, { id: "spark", label: "Städning" }, { id: "drop", label: "Hygien" },
  { id: "walk", label: "Rörelse" }, { id: "pause", label: "Paus" }, { id: "bag", label: "Väska" },
] as const;

// Original line icons share their geometry with the PDF renderer.
export type Icon = typeof activityIcons[number]["id"];
export const iconLines: Record<Icon, readonly (readonly (readonly [number, number])[])[]> = {
  list: [[[8, 6], [20, 6]], [[8, 12], [20, 12]], [[8, 18], [20, 18]], [[4, 6], [4.4, 6]], [[4, 12], [4.4, 12]], [[4, 18], [4.4, 18]]],
  sun: [[[12, 7], [16, 9], [17, 13], [14, 17], [10, 17], [7, 14], [7, 10], [12, 7]], [[12, 2], [12, 4]], [[12, 20], [12, 22]], [[2, 12], [4, 12]], [[20, 12], [22, 12]], [[4.5, 4.5], [6, 6]], [[18, 18], [19.5, 19.5]], [[18, 6], [19.5, 4.5]], [[4.5, 19.5], [6, 18]]],
  moon: [[[14, 3], [11, 7], [11, 12], [15, 16], [20, 16], [17, 20], [12, 21], [7, 19], [4, 15], [4, 10], [7, 5], [11, 3], [14, 3]]],
  meal: [[[5, 4], [5, 10], [8, 12], [11, 10], [11, 4]], [[8, 4], [8, 20]], [[18, 4], [15, 8], [15, 13], [18, 13]], [[18, 4], [18, 20]]],
  book: [[[12, 6], [7, 4], [3, 5], [3, 18], [7, 17], [12, 19], [17, 17], [21, 18], [21, 5], [17, 4], [12, 6], [12, 19]]],
  work: [[[3, 8], [21, 8], [21, 20], [3, 20], [3, 8]], [[8, 8], [8, 4], [16, 4], [16, 8]], [[3, 13], [21, 13]], [[12, 12], [12, 15]]],
  house: [[[2, 12], [12, 3], [22, 12]], [[5, 10], [5, 21], [19, 21], [19, 10]], [[10, 21], [10, 15], [14, 15], [14, 21]]],
  spark: [[[11, 3], [13, 9], [19, 11], [13, 13], [11, 19], [9, 13], [3, 11], [9, 9], [11, 3]], [[19, 15], [19, 22]], [[15.5, 18.5], [22.5, 18.5]]],
  drop: [[[12, 3], [18, 11], [19, 15], [17, 19], [13, 21], [9, 20], [6, 17], [5, 14], [7, 10], [12, 3]], [[8, 14], [9, 17], [12, 18]]],
  walk: [[[13, 3], [15, 4], [15, 6], [13, 7], [11, 6], [11, 4], [13, 3]], [[6, 13], [9, 10], [13, 9], [16, 13], [20, 13]], [[13, 9], [11, 15], [15, 18], [16, 22]], [[11, 15], [7, 21]]],
  pause: [[[8, 5], [8, 19]], [[16, 5], [16, 19]]],
  bag: [[[4, 8], [20, 8], [21, 21], [3, 21], [4, 8]], [[8, 11], [8, 5], [10, 3], [14, 3], [16, 5], [16, 11]]],
};

export type Day = typeof days[number]["id"];
export type Part = typeof parts[number]["id"];
export type Color = typeof colors[number]["id"];
export type Status = "todo" | "done" | "skipped";
export type Flow = "ready" | "running" | "paused" | "finished";
export type Activity = {
  id: string; title: string; note: string; start: string; minutes: number | null;
  day: Day; part: Part; icon: Icon; color: Color; status: Status; priority: boolean;
};
export type Schedule = {
  id: string; kind: PlannerKind; title: string; goal: string; note: string; items: Activity[];
  appearance: "calm" | "bright"; weekView: "parts" | "clock"; weekdaysOnly: boolean;
  order: "manual" | "time"; hideDone: boolean; cleaning: "once" | "weekly"; flow: Flow;
};
export type Workspace = { version: 1; activeId: string; schedules: Schedule[] };
export const MAX_SCHEDULES = 30;
export const MAX_ACTIVITIES = 240;
export const MAX_BACKUP_BYTES = 7_000_000;
export const TITLE_LENGTH = 100;
export const NOTE_LENGTH = 600;
export const SCHEDULE_NOTE_LENGTH = 1500;
export const MAX_MINUTES = 1440;

export function uid() { return globalThis.crypto.randomUUID(); }

export function activity(values: Partial<Activity> & Pick<Activity, "title">): Activity {
  return { id: uid(), note: "", start: "", minutes: null, day: "mon", part: "morning", icon: "list", color: "sage", status: "todo", priority: false, ...values };
}

export function newSchedule(kind: PlannerKind, title = `Mitt ${plannerNames[kind].toLowerCase()}`, id = uid()): Schedule {
  return { id, kind, title, goal: "", note: "", items: [], appearance: "calm", weekView: "parts", weekdaysOnly: false,
    order: kind === "day" ? "time" : "manual", hideDone: false, cleaning: "once", flow: "ready" };
}

export function emptyWorkspace(kind: PlannerKind): Workspace {
  const initial = newSchedule(kind, undefined, "starter");
  return { version: 1, activeId: initial.id, schedules: [initial] };
}

export function activeSchedule(workspace: Workspace) {
  return workspace.schedules.find(({ id }) => id === workspace.activeId) ?? workspace.schedules[0];
}

export function changeSchedule(workspace: Workspace, schedule: Schedule): Workspace {
  return { ...workspace, schedules: workspace.schedules.map((item) => item.id === schedule.id ? schedule : item) };
}

export function duplicateSchedule(schedule: Schedule, title = `${schedule.title.slice(0, TITLE_LENGTH - 8)} (kopia)`): Schedule {
  return { ...schedule, id: uid(), title, flow: "ready", items: schedule.items.map((item) => ({ ...item, id: uid() })) };
}

export function mergeBackup(workspace: Workspace, imported: Workspace, kind: PlannerKind): Workspace {
  const isNew = JSON.stringify(workspace) === JSON.stringify(emptyWorkspace(kind));
  const existing = isNew ? [] : workspace.schedules;
  if (existing.length + imported.schedules.length > MAX_SCHEDULES) return workspace;

  const restored = imported.schedules.map((schedule) => ({ ...duplicateSchedule(schedule, schedule.title), flow: schedule.flow }));
  const activeIndex = imported.schedules.findIndex(({ id }) => id === imported.activeId);
  return { ...workspace, schedules: [...existing, ...restored], activeId: restored[activeIndex].id };
}

export function duplicateActivity(item: Activity, day = item.day): Activity {
  return { ...item, id: uid(), day, status: "todo" };
}

export function visibleDays(schedule: Schedule) {
  return schedule.kind === "week" && schedule.weekdaysOnly ? days.slice(0, 5) : days;
}

export function usesDays(schedule: Schedule) {
  return schedule.kind === "week" || (schedule.kind === "clean" && schedule.cleaning === "weekly");
}

export function orderedItems(schedule: Schedule) {
  return schedule.order === "time"
    ? [...schedule.items].sort((a, b) => (a.start || "24:00").localeCompare(b.start || "24:00"))
    : schedule.items;
}

export function updateItems(schedule: Schedule, items: Activity[]): Schedule {
  const hasMore = items.some((item) => item.status === "todo");
  const flow = schedule.kind !== "routine" ? schedule.flow
    : !hasMore && schedule.flow === "running" ? "finished"
    : hasMore && schedule.flow === "finished" ? "ready" : schedule.flow;
  return { ...schedule, items, flow };
}

export function setStatus(schedule: Schedule, id: string, status: Status): Schedule {
  return updateItems(schedule, schedule.items.map((item) => item.id === id ? { ...item, status } : item));
}

export function moveActivity(schedule: Schedule, id: string, targetId: string, after: boolean): Schedule {
  if (id === targetId) return schedule;
  const list = orderedItems(schedule);
  const item = list.find((row) => row.id === id);
  const target = list.find((row) => row.id === targetId);
  if (!item || !target) return schedule;
  const items = list.filter((row) => row.id !== id);
  const index = items.findIndex((row) => row.id === targetId);
  items.splice(index + Number(after), 0, { ...item, day: target.day, part: target.part });
  return { ...schedule, order: "manual", items };
}

function minuteAt(time: string) {
  const [hour, minute] = time.split(":").map(Number);
  return hour * 60 + minute;
}

export function timeLabel(item: Activity) {
  if (!item.start) return item.minutes ? `${item.minutes} min` : "";
  if (!item.minutes) return item.start;
  const end = (minuteAt(item.start) + item.minutes) % 1440;
  return `${item.start}–${String(Math.floor(end / 60)).padStart(2, "0")}:${String(end % 60).padStart(2, "0")}`;
}

export function activityPair(schedule: Schedule, minute?: number) {
  const open = orderedItems(schedule).filter(({ status }) => status === "todo");
  const timed = schedule.kind === "day" && minute !== undefined
    ? open.filter((item) => item.start && minute >= minuteAt(item.start) && minute < minuteAt(item.start) + (item.minutes ?? 30)).at(-1)
    : undefined;
  const index = timed ? open.indexOf(timed) : 0;
  return { current: open[index], next: open[index + 1] };
}

function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Ogiltigt schema.");
  return value as Record<string, unknown>;
}

function textField(value: unknown, max: number, required = false) {
  if (typeof value !== "string" || value.length > max || (required && !value.trim())) throw new Error("Ogiltig text i schemat.");
  return value;
}

function choice<T extends string>(value: unknown, choices: readonly T[]): T {
  if (typeof value === "string" && choices.includes(value as T)) return value as T;
  throw new Error("Ogiltigt val i schemat.");
}

function flag(value: unknown) {
  if (typeof value !== "boolean") throw new Error("Ogiltig inställning i schemat.");
  return value;
}

function readActivity(value: unknown): Activity {
  const row = record(value);
  const start = textField(row.start, 5);
  const minutes = row.minutes;
  if ((start && !/^([01]\d|2[0-3]):[0-5]\d$/.test(start))
    || (minutes !== null && (typeof minutes !== "number" || !Number.isInteger(minutes) || minutes < 1 || minutes > MAX_MINUTES))) {
    throw new Error("Ogiltig tid i schemat.");
  }
  return {
    id: textField(row.id, 80, true), title: textField(row.title, TITLE_LENGTH, true), note: textField(row.note, NOTE_LENGTH), start, minutes,
    day: choice(row.day, days.map(({ id }) => id)), part: choice(row.part, parts.map(({ id }) => id)),
    icon: choice(row.icon, activityIcons.map(({ id }) => id)), color: choice(row.color, colors.map(({ id }) => id)),
    status: choice(row.status, ["todo", "done", "skipped"]), priority: flag(row.priority),
  };
}

function readSchedule(value: unknown, kind: PlannerKind): Schedule {
  const schedule = record(value);
  if (schedule.kind !== kind || !Array.isArray(schedule.items) || schedule.items.length > MAX_ACTIVITIES) throw new Error("Fel typ av schema eller för många aktiviteter.");
  const items = schedule.items.map(readActivity);
  if (new Set(items.map(({ id }) => id)).size !== items.length) throw new Error("Schemat innehåller dubbletter av aktivitets-ID.");
  return {
    id: textField(schedule.id, 80, true), kind, title: textField(schedule.title, TITLE_LENGTH, true),
    goal: textField(schedule.goal, NOTE_LENGTH), note: textField(schedule.note, SCHEDULE_NOTE_LENGTH), items,
    appearance: choice(schedule.appearance, ["calm", "bright"]), weekView: choice(schedule.weekView, ["parts", "clock"]),
    weekdaysOnly: flag(schedule.weekdaysOnly), order: choice(schedule.order, ["manual", "time"]),
    hideDone: flag(schedule.hideDone), cleaning: choice(schedule.cleaning, ["once", "weekly"]),
    flow: choice(schedule.flow, ["ready", "running", "paused", "finished"]),
  };
}

export function readWorkspace(raw: string, kind: PlannerKind): Workspace {
  const workspace = record(JSON.parse(raw));
  if (workspace.version !== 1 || !Array.isArray(workspace.schedules) || workspace.schedules.length < 1 || workspace.schedules.length > MAX_SCHEDULES) throw new Error("Säkerhetskopian har fel format eller version.");
  const schedules = workspace.schedules.map((schedule) => readSchedule(schedule, kind));
  const activeId = textField(workspace.activeId, 80, true);
  if (new Set(schedules.map(({ id }) => id)).size !== schedules.length || !schedules.some(({ id }) => id === activeId)) throw new Error("Säkerhetskopian innehåller ogiltiga schema-ID.");
  return { version: 1, activeId, schedules };
}
