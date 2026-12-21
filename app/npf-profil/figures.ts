import { box, circle, dimensionColors, label, line, palette as p, type Mark, type Figure } from "../_components/npf-report/figure";
import { frequencyFigure, maskingFigure, stacked, evidenceFigure, strategyFigure, neuroMap } from "../_components/npf-report/profileFigures";
import { reportNumber } from "../_components/npf-report/format";
import { signatureFigure } from "../_components/npf-report/signature";
import type { NpfPresentation } from "./presentation";

export const formatNpf = (value: number) => reportNumber(value, "sv-SE");
export const planLabels = ["Svarsmönster", "Prova", "Följ upp"] as const;

export function lensFigure(lens: NpfPresentation["lenses"][number]) {
  const items = lens.evidence;
  const labels = items.map(item => item.label);
  if (lens.kind === "dial") return maskingFigure(items, labels);
  if (lens.kind === "senses") return frequencyFigure(items, labels, "sensory");
  const width = 664, height = 62 + items.length * 61;
  const marks: Mark[] = [box([0, 0], width, height, { fill: p.forest }, 16)];
  items.forEach((item, index) => {
    const y = 43 + index * 61, color = dimensionColors["ABCDEF".indexOf(item.id[0])];
    marks.push(circle([36, y + 3], 8, { fill: color }), label([60, y + 2], item.label, 17, p.paper, "start", "strong"));
    marks.push(label([60, y + 24], item.answer, 13, color));
    for (let step = 1; step <= 4; step++) {
      const x = 363 + 68 * (step - 1);
      marks.push(line([[x, y + 10], [x + 57, y + 10]], { stroke: step <= item.value ? color : p.grid, weight: 5 }));
      marks.push(circle([x + 57, y + 10], 4.2, { fill: step <= item.value ? color : p.panel, stroke: color, weight: .65 }));
    }
    marks.push(line([[60, y + 35], [614, y + 35]], { stroke: p.grid, weight: .8 }));
  });
  return { width, height, marks };
}

export function overviewFigure(report: NpfPresentation): Figure {
  const width = 688, height = 310;
  const marks: Mark[] = [box([0, 0], width, height, { fill: p.forest }, 20)];
  report.axes.forEach((axis, index) => {
    const x = 24 + index % 3 * 216, y = 24 + Math.floor(index / 3) * 137;
    const color = dimensionColors[index];
    marks.push(box([x, y], 205, 124, { fill: p.panel, stroke: p.grid }, 11));
    marks.push(...stacked(axis.short, [x + 16, y + 26], 20, p.paper, 15));
    marks.push(label([x + 16, y + 78], formatNpf(axis.value), 36, color, "start", "serif"));
    marks.push(label([x + 70, y + 77], "/ 100", 12, p.pale));
    for (let tick = 0; tick < 20; tick++) {
      marks.push(box([x + 16 + tick * 8.6, y + 98], 6, 8, { fill: axis.value >= (tick + 1) * 5 ? color : p.grid }, 1));
    }
  });
  return { width, height, marks };
}

export function contextFigure(report: NpfPresentation) {
  return frequencyFigure(report.context, report.context.map(item => item.label), "impact");
}

export function sampleFigure(report: NpfPresentation, key: string): Figure | null {
  if (key === "signatur") return signatureFigure(report.axes.map(axis => axis.value));
  if (key === "karta") return neuroMap(report.axes, formatNpf);
  if (key === "dimensioner") return overviewFigure(report);
  if (key === "vardag") return contextFigure(report);
  if (key === "kombinationer") return report.findings[0] ? evidenceFigure(report.findings[0].evidence, "Svar tillsammans") : null;
  if (key === "strategier") return report.strategies[0] ? strategyFigure(report.strategies[0].evidence, planLabels) : null;
  const lens = report.lenses.find(item => item.id === key);
  return lens ? lensFigure(lens) : null;
}
