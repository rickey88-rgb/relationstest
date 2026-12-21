import type { Figure, Mark } from "./figure";

export type FigureHotspot = { id: string; x: number; y: number; width: number; height: number };

function shape(mark: Mark, key: number) {
  if (mark.kind === "text") {
    return <text key={key} x={mark.at[0]} y={mark.at[1]} fill={mark.fill} fontSize={mark.size} textAnchor={mark.align}
      fontFamily={mark.face === "serif" ? "Georgia, serif" : "Arial, sans-serif"} fontWeight={mark.face === "strong" ? 700 : 400}>{mark.text}</text>;
  }
  const ink = { fill: mark.fill ?? "none", stroke: mark.stroke, strokeWidth: mark.weight, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (mark.kind === "circle") return <circle key={key} cx={mark.at[0]} cy={mark.at[1]} r={mark.radius} {...ink} />;
  if (mark.kind === "rect") return <rect key={key} x={mark.at[0]} y={mark.at[1]} width={mark.width} height={mark.height} rx={mark.radius} {...ink} />;
  const d = mark.path.map(({ op, c }) => op.toUpperCase() + c.map(value => value.toFixed(2)).join(" ")).join(" ");
  return <path key={key} d={d} {...ink} />;
}

export default function FigureSvg({ figure, className, hotspots, onSelect }: {
  figure: Figure; className?: string; hotspots?: readonly FigureHotspot[]; onSelect?: (id: string) => void;
}) {
  // Adjacent HTML supplies the same values and keyboard controls.
  return <svg className={className} viewBox={`0 0 ${figure.width} ${figure.height}`} width={figure.width} height={figure.height} aria-hidden="true">
    {figure.marks.map(shape)}
    {hotspots?.map(({ id, x, y, width, height }) =>
      <rect key={id} x={x} y={y} width={width} height={height} fill="transparent" style={{ cursor: "pointer" }} onClick={() => onSelect?.(id)} />
    )}
  </svg>;
}
