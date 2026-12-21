import { arc, box, circle, cubic, dimensionColors, label, line, move, palette as p, path, polar, sector, wrapWords, type Figure, type Mark, type Point } from "./figure";
export type ProfileAxis = { id: string; short: string; value: number };
type Evidence = { id: string; label: string; value: number; answer: string };
type Format = (value: number) => string;
const tau = Math.PI * 2;
export const accent = (id: string) => dimensionColors["ABCDEFGH".indexOf(id[0])] ?? p.sky;
const mapCenter: Point = [360, 257];
const mapTurn = (index: number, count: number) => -Math.PI / 2 + tau * index / count;

export function mapSelections(axes: readonly ProfileAxis[]) {
  return axes.map((axis, index) => {
    const [x, y] = polar(mapCenter, 174, mapTurn(index, axes.length));
    return { id: axis.id, x: x - 27, y: y - 22, width: 54, height: 44 };
  });
}


export function stacked(text: string, at: Point, columns: number, colour: string, size: number, align: "start" | "middle" | "end" = "start") {
  return wrapWords(text, columns).map((part, index) => label([at[0], at[1] + index * (size + 5)], part, size, colour, align, "strong"));
}

export function neuroMap(axes: readonly ProfileAxis[], format: Format, selected?: string): Figure {
  const size = { width: 720, height: 525 };
  const center = mapCenter;
  const radius = 154;
  const angle = (index: number) => mapTurn(index, axes.length);
  const marks: Mark[] = [box([0, 0], size.width, size.height, { fill: p.forest }, 20)];
  axes.forEach((axis, index) => {
    const turn = angle(index);
    const color = accent(axis.id);
    marks.push(
      sector(center, 20, radius, turn - .32, turn + .32, { fill: axis.id === selected ? "#254779" : "#20385C" }),
      sector(center, 168, 175, turn - .29, turn + .29, { fill: color }),
      line([center, polar(center, radius, turn)], { stroke: "#55769B", weight: .8 }),
    );
  });
  const points = axes.map(({ value }, index) => polar(center, radius * value / 100, angle(index)));
  marks.push(line(points, { fill: "#315C9B" }, true));
  for (const step of [25, 50, 75, 100]) {
    const ring = Array.from({ length: 64 }, (_, index) => polar(center, step * radius / 100, tau * index / 64));
    marks.push(line(ring, { stroke: "#6487B4", weight: step === 100 ? 1.3 : .8 }, true));
  }
  marks.push(line(points, { stroke: p.accent, weight: 2.4 }, true));
  marks.push(circle(center, 4, { fill: p.paper }));
  axes.forEach((axis, index) => {
    const turn = angle(index);
    const [x, y] = polar(center, index % 4 === 0 ? 213 : 196, turn);
    const align = x < 330 ? "end" : x > 390 ? "start" : "middle";
    const color = accent(axis.id);
    marks.push(
      circle(points[index], axis.id === selected ? 8 : 5, { fill: color, stroke: p.forest, weight: 1.6 }),
      label([x, y - 2], axis.short, 17, p.pale, align, "strong"),
      label([x, y + 23], format(axis.value), 25, color, align, "serif"),
    );
  });
  return { ...size, marks };
}

export function dimensionScale(axis: ProfileAxis, format: Format): Figure {
  const width = 620;
  const start = 28;
  const run = width - 2 * start;
  const x = start + run * (axis.value / 100);
  const colour = accent(axis.id);
  const marks: Mark[] = [box([0, 0], width, 134, { fill: p.forest }, 13)];
  for (let index = 0; index < 40; index++) {
    const fill = axis.value >= (index + 1) * 2.5;
    marks.push(box([start + index * run / 40, 54], run / 40 - 3.2, 17, { fill: fill ? colour : p.grid }, 1.8));
  }
  marks.push(
    line([[x, 43], [x, 80]], { stroke: p.paper, weight: 1.8 }),
    circle([x, 42], 3.6, { fill: p.paper }),
    label([Math.max(42, Math.min(578, x)), 29], format(axis.value), 25, colour, "middle", "serif"),
    ...[0, 25, 50, 75, 100].map(level => label([start + run * level / 100, 105], String(level), 13, p.pale, "middle")),
  );
  return { width, height: 134, marks };
}


const glyphs: readonly (readonly (readonly Point[])[])[] = [
  [[[1, 15], [6, 15], [10, 8], [15, 23], [20, 4], [24, 18], [30, 18]]],
  [[[15, 1], [15, 7]], [[15, 23], [15, 29]], [[1, 15], [7, 15]], [[23, 15], [29, 15]], [[5, 5], [10, 10]], [[20, 20], [25, 25]], [[5, 25], [10, 20]], [[20, 10], [25, 5]]],
  [[[2, 9], [9, 2], [16, 9], [23, 2], [29, 8]], [[2, 16], [9, 9], [16, 16], [23, 9], [29, 15]], [[2, 23], [9, 16], [16, 23], [23, 16], [29, 22]]],
  [[[8, 24], [3, 18], [15, 3], [27, 18], [22, 24], [15, 27], [8, 24]], [[15, 11], [12, 19], [19, 19]]],
  [[[2, 8], [12, 14], [2, 20]], [[28, 8], [18, 14], [28, 20]], [[15, 3], [15, 26]]],
];

function icon(index: number, x: number, y: number, colour: string) {
  return glyphs[index].map(points => line(points.map(([a, b]) => [x + a, y + b]), { stroke: colour, weight: 1.65 }));
}

export function frequencyFigure(items: readonly Evidence[], names: readonly string[], group: "sensory" | "impact"): Figure {
  const width = 646;
  const height = 40 + items.length * 74;
  const colors = group === "sensory" ? [p.aqua, p.lime, p.lilac, p.peach, p.sky] : [p.sky, p.mint, p.lilac, p.gold, p.peach];
  const marks: Mark[] = [box([0, 0], width, height, { fill: p.forest }, 18)];
  items.forEach((item, index) => {
    const y = 52 + 74 * index;
    const color = colors[index];
    marks.push(
      circle([53, y], 25, { fill: p.panel, stroke: color, weight: .8 }),
      ...(group === "sensory" ? icon(index, 38, y - 15, color) : [label([53, y + 5], item.id, 14, color, "middle", "strong")]),
      label([92, y - 1], names[index], 17, p.paper, "start", "strong"),
      label([92, y + 20], item.answer, 13, color),
      line([[92, y + 36], [616, y + 36]], { stroke: p.grid }),
    );
    for (let step = 1; step <= 4; step++) {
      const x = 424 + (step - 1) * 48;
      const filled = item.value >= step;
      marks.push(box([x, y - 11], 38, 21, { fill: filled ? color : p.panel, stroke: filled ? color : "#6487B4" }, 6));
    }
  });
  return { width, height, marks };
}

export function maskingFigure(items: readonly Evidence[], names: readonly string[]): Figure {
  const width = 664;
  const height = 362;
  const marks: Mark[] = [box([0, 0], width, height, { fill: p.forest }, 18)];
  const colors = [p.mint, p.aqua, p.peach, p.lilac, p.sky];
  items.forEach((item, index) => {
    const x = index < 3 ? 122 + index * 209 : 226 + (index - 3) * 210;
    const y = index < 3 ? 82 : 238;
    const color = colors[index];
    for (let step = 1; step <= 4; step++) {
      const begin = Math.PI * .74 + (step - 1) * Math.PI * .375;
      marks.push(arc([x, y], 50, begin, begin + 1.02, step <= item.value ? color : p.grid, 8));
    }
    marks.push(...icon(index, x - 15, y - 15, color));
    marks.push(label([x, y + 66], names[index], 17, p.paper, "middle", "strong"));
    marks.push(label([x, y + 87], item.answer, 13, color, "middle"));
  });
  return { width, height, marks };
}


export function evidenceFigure(items: readonly Evidence[], heading: string): Figure {
  const width = 650;
  const height = 40 + items.length * 39;
  const middle = height / 2;
  const marks: Mark[] = [box([0, 0], width, height, { fill: p.frost }, 13)];
  items.forEach((item, index) => {
    const y = 39 + index * 39;
    const color = accent(item.id);
    marks.push(
      box([15, y - 12], 34, 24, { fill: p.forest }, 6),
      label([32, y + 4], item.id, 12, color, "middle", "strong"),
      ...stacked(item.label, [62, y + (item.label.length > 33 ? -4 : 4)], 33, p.ink, 13),
      label([427, y + 4], item.answer, 13, p.muted, "end"),
      path([move([444, y]), cubic([479, y], [469, middle], [511, middle])], { stroke: p.green, weight: 1.25 }),
    );
  });
  marks.push(
    box([511, middle - 21], 122, 42, { fill: p.forest }, 8),
    label([572, middle + 5], heading, 14, p.paper, "middle", "strong"),
  );
  return { width, height, marks };
}

export function strategyFigure(sources: readonly Evidence[], labels: readonly [string, string, string]): Figure {
  const width = 650;
  const height = 118;
  const marks: Mark[] = [box([0, 0], width, height, { fill: p.forest }, 13)];
  const xs = [114, 324, 535];
  const colors = [p.mint, p.lime, p.sky];
  marks.push(line([[xs[0], 42], [xs[2], 42]], { stroke: "#7199CB", weight: 1.4 }));
  for (let index = 0; index < xs.length; index++) {
    const x = xs[index];
    marks.push(
      circle([x, 42], 20, { fill: p.panel, stroke: colors[index], weight: 1.4 }),
      label([x, 47], String(index + 1), 18, colors[index], "middle", "serif"),
      label([x, 84], labels[index], 16, p.paper, "middle", "strong"),
    );
  }
  marks.push(label([114, 104], sources.map(item => item.id).join(" / "), 12, p.mint, "middle"));
  return { width, height, marks };
}
