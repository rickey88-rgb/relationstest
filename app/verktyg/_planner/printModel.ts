import { orderedItems, parts, plannerNames, timeLabel, usesDays, visibleDays, type Activity, type Schedule } from "./model";

export type PrintOptions = { orientation: "portrait" | "landscape"; colors: boolean; source: boolean };
export type PrintRow = { item: Activity; caption: string };
export type PrintSection = { title: string; rows: PrintRow[] };

export function printSections(schedule: Schedule): PrintSection[] {
  const items = orderedItems(schedule);
  const caption = (item: Activity) => [
    schedule.kind === "week" && schedule.weekView === "parts" ? parts.find(({ id }) => id === item.part)?.label : "",
    timeLabel(item), item.priority ? "Prioriterad" : "", item.status === "skipped" ? "Överhoppad" : "",
  ].filter(Boolean).join(" · ");
  const rows = (entries: Activity[]) => entries.map((item) => ({ item, caption: caption(item) }));
  if (usesDays(schedule)) return visibleDays(schedule).map(({ id, name }) => ({ title: name, rows: rows(items.filter(({ day }) => day === id)) }));
  return [{ title: schedule.kind === "routine" ? "Steg i rutinen" : schedule.kind === "clean" ? "Städuppgifter" : "Dagens aktiviteter", rows: rows(items) }];
}

export function printFilename(schedule: Schedule) {
  const name = schedule.title.normalize("NFC").replace(/[<>:"/\\|?*\p{Cc}]/gu, "-").trim();
  return `${name || plannerNames[schedule.kind]}.pdf`;
}
