export type Point = readonly [x: number, y: number];
export type PathCommand = { op: "m" | "l" | "c" | "h"; c: readonly number[] };
type Ink = { fill?: string; stroke?: string; weight?: number };
export type Mark =
  | ({ kind: "path"; path: readonly PathCommand[] } & Ink)
  | ({ kind: "circle"; at: Point; radius: number } & Ink)
  | ({ kind: "rect"; at: Point; width: number; height: number; radius: number } & Ink)
  | { kind: "text"; at: Point; text: string; size: number; fill: string; align: "start" | "middle" | "end"; face: "body" | "serif" | "strong" };
export type Figure = { width: number; height: number; marks: readonly Mark[] };

export const palette = {
  forest: "#0B192C", panel: "#12243D", grid: "#36577D", paper: "#F5F5F7", ink: "#0B192C",
  muted: "#405671", pale: "#B8C9DF", line: "#B8C9DF", frost: "#E8EFF8",
  accent: "#8CB8FF",
  lime: "#D9F481", mint: "#9CE0B1", lilac: "#DCBCF5", iris: "#A993E2",
  aqua: "#90D9CD", peach: "#F1BEA4", gold: "#EBD08A", sky: "#99C9EC",
  green: "#304D9F", purple: "#655587", bronze: "#775B2F",
} as const;

export const dimensionColors = [palette.lime, palette.mint, palette.lilac, palette.iris, palette.aqua, palette.peach, palette.gold, palette.sky] as const;

export const move = ([x, y]: Point): PathCommand => ({ op: "m", c: [x, y] });
export const lineTo = ([x, y]: Point): PathCommand => ({ op: "l", c: [x, y] });
export const cubic = (a: Point, b: Point, end: Point): PathCommand => ({ op: "c", c: [...a, ...b, ...end] });
const close: PathCommand = { op: "h", c: [] };
export const path = (commands: readonly PathCommand[], ink: Ink): Mark => ({ kind: "path", path: commands, ...ink });
export const circle = (at: Point, radius: number, ink: Ink): Mark => ({ kind: "circle", at, radius, ...ink });
export const box = (at: Point, width: number, height: number, ink: Ink, radius = 0): Mark => ({ kind: "rect", at, width, height, radius, ...ink });
export const label = (at: Point, text: string, size: number, fill: string, align: "start" | "middle" | "end" = "start", face: "body" | "serif" | "strong" = "body"): Mark =>
  ({ kind: "text", at, text, size, fill, align, face });

export function polar([cx, cy]: Point, radius: number, angle: number): Point {
  return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
}

export function line(points: readonly Point[], ink: Ink, closed = false): Mark {
  return path([move(points[0]), ...points.slice(1).map(lineTo), ...(closed ? [close] : [])], ink);
}

export function arcPoints(center: Point, radius: number, start: number, end: number) {
  const count = Math.max(2, Math.ceil(Math.abs(end - start) * radius / 5));
  return Array.from({ length: count + 1 }, (_, index) => polar(center, radius, start + (end - start) * index / count));
}

export function arc(center: Point, radius: number, start: number, end: number, colour: string, weight: number) {
  return line(arcPoints(center, radius, start, end), { stroke: colour, weight });
}

export function sector(center: Point, inner: number, outer: number, start: number, end: number, ink: Ink) {
  return line([...arcPoints(center, outer, start, end), ...arcPoints(center, inner, end, start)], ink, true);
}

export function wrapWords(text: string, limit: number) {
  const lines: string[] = [];
  let row = "";
  for (const word of text.split(" ")) {
    if (row && row.length + word.length + 1 > limit) { lines.push(row); row = word; }
    else row = row ? row + " " + word : word;
  }
  if (row) lines.push(row);
  return lines;
}
