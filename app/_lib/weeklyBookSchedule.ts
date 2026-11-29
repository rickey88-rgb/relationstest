const day = 86_400_000;
const week = 7 * day;
const stockholmDate = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Stockholm", year: "numeric", month: "2-digit", day: "2-digit",
});
const stockholmOffset = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Stockholm", timeZoneName: "longOffset",
});
const firstMonday = Date.UTC(2026, 10, 30);

function mondayDate(value: string | undefined) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return;
  const stamp = Date.parse(value + "T00:00:00Z");
  if (!Number.isFinite(stamp)) return;
  const date = new Date(stamp);
  if (date.getUTCDay() === 1 && date.toISOString().slice(0, 10) === value) return stamp;
}

export function stockholmWeek(now: Date) {
  const date = Date.parse(stockholmDate.format(now) + "T00:00:00Z");
  const monday = date - ((new Date(date).getUTCDay() + 6) % 7) * day;
  const next = monday + week;
  // At Stockholm's Monday midnight the Sunday daylight-saving change is already over.
  const zone = stockholmOffset.formatToParts(next).find(({ type }) => type === "timeZoneName")?.value;
  const offset = zone?.match(/^GMT([+-])(\d{2}):(\d{2})$/);
  const minutes = offset ? (offset[1] === "-" ? -1 : 1) * (Number(offset[2]) * 60 + Number(offset[3])) : 0;
  return { monday, key: new Date(monday).toISOString().slice(0, 10), nextMonday: next - minutes * 60_000 };
}

export function rotateWeeklyBook<T extends { id: string }>(
  books: readonly T[], now: Date, { start, override }: { start?: string; override?: string } = {},
) {
  const current = stockholmWeek(now);
  const [overrideWeek, overrideId, extra] = override?.split("=").map((value) => value.trim()) ?? [];
  const pinned = !extra && overrideWeek === current.key ? books.find(({ id }) => id === overrideId) : undefined;
  const elapsed = Math.max(0, (current.monday - (mondayDate(start?.trim()) ?? firstMonday)) / week);
  const book = books.length ? pinned ?? books[elapsed % books.length] : undefined;
  return { book, ...current };
}
