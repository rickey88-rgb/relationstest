import { arc, box, circle, cubic, label, line, move, palette as p, path, polar, type Figure, type Mark, type Point } from "../../_components/npf-report/figure";
import { accent, stacked } from "../../_components/npf-report/profileFigures";
export { dimensionScale, evidenceFigure, frequencyFigure, mapSelections, maskingFigure, neuroMap, strategyFigure } from "../../_components/npf-report/profileFigures";
import { copy } from "./copy";
import { editorial } from "./editorial";
import type { AudhdPresentation } from "./presentation";
type Friction = AudhdPresentation["frictions"][number];
type Format = (value: number) => string;
const tau = Math.PI * 2;
const groups = [p.lime, p.lilac] as const;
const frictionY = (index: number) => 62 + index * 86;


export function frictionSelections(items: readonly Friction[]) {
  return items.map(({ id }, index) => ({ id, x: 292, y: frictionY(index) - 25, width: 136, height: 50 }));
}


export function doubleProfile(report: AudhdPresentation, format: Format): Figure {
  const width = 720;
  const height = 408;
  const text = copy[report.market];
  const marks: Mark[] = [box([0, 0], width, height, { fill: p.forest }, 18)];
  [text.adhd, text.autism].forEach((name, index) => {
    const x = 181 + 358 * index;
    const c: Point = [x, 169];
    const radius = 97;
    const value = report.indices[index];
    const colour = groups[index];
    marks.push(box([12 + 358 * index, 12], 338, height - 24, { fill: p.panel, stroke: "#36577D" }, 14));
    marks.push(label([x, 39], name, 17, p.paper, "middle", "strong"));
    marks.push(arc(c, radius, Math.PI, tau, p.grid, 14));
    if (value > 0) marks.push(arc(c, radius, Math.PI, Math.PI + Math.PI * value / 100, colour, 14));
    [0, 25, 50, 75, 100].forEach(step => {
      const turn = Math.PI + Math.PI * step / 100;
      marks.push(line([polar(c, 109, turn), polar(c, 116, turn)], { stroke: p.pale, weight: .9 }));
    });
    marks.push(
      label([x, 148], format(value), 60, colour, "middle", "serif"),
      label([x, 171], "/ 100", 14, p.pale, "middle"),
      label([x - 116, 188], "0", 11, p.pale, "middle"),
      label([x + 116, 188], "100", 11, p.pale, "middle"),
      line([[x - 135, 209], [x + 135, 209]], { stroke: p.grid }),
    );
    report.axes.filter(axis => axis.group === (index === 0 ? "adhd" : "autism")).forEach((axis, row) => {
      const y = 243 + row * 50;
      marks.push(label([x - 133, y], axis.short, 14, p.paper, "start", "strong"));
      marks.push(label([x + 133, y], format(axis.value), 17, accent(axis.id), "end", "serif"));
      marks.push(box([x - 133, y + 10], 266, 5, { fill: p.grid }, 2));
      if (axis.value > 0) marks.push(box([x - 133, y + 10], 266 * axis.value / 100, 5, { fill: accent(axis.id) }, 2));
    });
  });
  return { width, height, marks };
}

export function interactionMap(items: readonly Friction[], selected?: string): Figure {
  const width = 720;
  const height = items.length * 86 + 42;
  const marks: Mark[] = [box([0, 0], width, height, { fill: p.forest }, 18)];
  items.forEach((item, index) => {
    const y = frictionY(index);
    const color = item.id === selected || !selected ? p.gold : "#9EAAC0";
    const middle = 360;
    const left = 234;
    const right = 486;
    if (index > 0) marks.push(line([[25, y - 44], [695, y - 44]], { stroke: "#36577D", weight: .7 }));
    marks.push(
      path([move([left, y]), cubic([276, y], [263, y - 18], [middle - 68, y - 18])], { stroke: color, weight: 1 + .6 * item.answer.value }),
      path([move([middle + 68, y + 18]), cubic([457, y + 18], [444, y], [right, y])], { stroke: color, weight: 1 + .6 * item.answer.value }),
      circle([left, y], 7, { fill: p.forest, stroke: color, weight: 2 }),
      circle([right, y], 7, { fill: p.forest, stroke: color, weight: 2 }),
      box([middle - 68, y - 25], 136, 50, { fill: item.id === selected ? "#2A436E" : "#20385C", stroke: color, weight: 1 }, 11),
      label([middle, y - 5], item.answer.id, 12, color, "middle", "strong"),
      label([middle, y + 14], item.answer.answer, 14, p.paper, "middle", "strong"),
      ...stacked(item.sides[0], [218, y + (item.sides[0].length > 23 ? -5 : 5)], 23, p.paper, 15, "end"),
      ...stacked(item.sides[1], [502, y + (item.sides[1].length > 23 ? -5 : 5)], 23, p.paper, 15),
    );
  });
  return { width, height, marks };
}


export function impactSummary(report: AudhdPresentation, format: Format): Figure {
  const impact = report.impact.combined;
  const width = 660;
  const height = 252;
  const c: Point = [143, 126];
  const text = editorial[report.market];
  const values = [report.axes[7], ...report.impactEvidence];
  const colors = [p.sky, p.mint, p.lilac, p.gold];
  const marks: Mark[] = [box([0, 0], width, height, { fill: p.forest }, 17)];
  const from = Math.PI * .72;
  const length = Math.PI * 1.56;
  marks.push(arc(c, 77, from, from + length, p.grid, 12));
  if (impact > 0) marks.push(arc(c, 77, from, from + length * (impact / 100), p.sky, 12));
  marks.push(label([143, 128], format(impact), 55, p.sky, "middle", "serif"));
  marks.push(label([143, 150], "/ 100", 14, p.pale, "middle"));
  marks.push(label([143, 218], text.impactTotal, 15, p.paper, "middle", "strong"));
  marks.push(line([[276, 26], [276, 225]], { stroke: p.grid, weight: 1 }));
  values.forEach((item, index) => {
    const y = 52 + 49 * index;
    const name = "name" in item ? item.name : item.label;
    const answer = "name" in item ? format(item.value) + " / 100" : item.answer;
    const value = "name" in item ? item.value / 100 : item.value / 4;
    marks.push(label([306, y], name, 13.5, p.paper, "start", "strong"));
    marks.push(label([632, y], answer, 13, colors[index], "end", "strong"));
    marks.push(box([306, y + 9], 326, 7, { fill: p.grid }, 3.5));
    if (value > 0) marks.push(box([306, y + 9], 326 * value, 7, { fill: colors[index] }, 3.5));
  });
  return { width, height, marks };
}

