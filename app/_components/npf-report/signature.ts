import { exportFigureSvg } from "./figureSvgExport";
import { arc, box, circle, dimensionColors, line, palette, polar, type Figure, type Point } from "./figure";

export const signatureSize = 400;
const center: Point = [200, 200];
const turn = Math.PI * 2;

export function signatureGeometry(values: readonly number[]) {
  const spokes = values.map((value, index) => {
    const angle = -Math.PI / 2 + index * turn / values.length;
    const [x, y] = polar(center, 100 + value * .56, angle);
    return { angle, marker: { x, y } };
  });
  const traces = Array.from({ length: 25 }, (_, ring) => {
    const points = Array.from({ length: 176 }, (_, step) => {
      const t = step / 176 * turn;
      const twist = (ring - 12) * .022;
      const sector = step / 176 * values.length;
      const index = Math.floor(sector);
      const blend = (1 - Math.cos((sector - index) * Math.PI)) / 2;
      const value = values[index] * (1 - blend) + values[(index + 1) % values.length] * blend;
      const weave = Math.cos(3 * t + twist * 3) * (12 + ring * .63)
        + Math.sin(5 * t - twist * 2) * (4 + ring * .2);
      const radius = 30 + ring * 3.8 + value * (.14 + ring * .009) + weave;
      const [x, y] = polar(center, radius, t - Math.PI / 2 + twist);
      return { x, y };
    });
    return { points };
  });
  return { spokes, traces };
}

export function signatureFigure(values: readonly number[]): Figure {
  const { traces, spokes } = signatureGeometry(values);
  const marks = [
    box([0, 0], 400, 400, { fill: palette.forest }),
    circle(center, 185, { stroke: "#2D4B75" }),
    circle(center, 174, { stroke: "#263E60" }),
    circle(center, 160, { stroke: "#2A456A" }),
    ...Array.from({ length: 96 }, (_, index) => {
      const angle = -Math.PI / 2 + index * turn / 96;
      return line([polar(center, index % 12 === 0 ? 175 : 182, angle), polar(center, 189, angle)],
        { stroke: index % 12 === 0 ? "#8CB8FF" : "#486B97", weight: index % 12 === 0 ? 1 : .55 });
    }),
    ...spokes.map(({ angle }, index) => arc(center, 170, angle - .24, angle + .24, dimensionColors[index], 2.8)),
    ...traces.map(({ points }, index) => line(points.map(({ x, y }) => [x, y]),
      { stroke: index % 6 === 0 ? palette.accent : ["#4263EB", "#577EDC", "#739BEA", "#8CB8FF", "#B8C9DF"][Math.floor(index / 5)],
        weight: index % 6 === 0 ? 1.65 : .7 }, true)),
    ...spokes.flatMap(({ angle, marker: { x, y } }, index) => [
      line([[x, y], polar(center, 164, angle)], { stroke: "#6487B4", weight: .65 }),
      circle([x, y], 4.2, { fill: palette.forest, stroke: dimensionColors[index], weight: 1.4 }),
      circle([x, y], 1.4, { fill: dimensionColors[index] }),
    ]),
  ];
  return { width: 400, height: 400, marks };
}

export function signatureSvg(values: readonly number[], label: string) {
  return exportFigureSvg(signatureFigure(values), label, 1000);
}
