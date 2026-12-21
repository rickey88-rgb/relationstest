import type { Figure, Mark } from "./figure";

function xml(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

function svgMark(mark: Mark) {
  if (mark.kind === "text") {
    const family = mark.face === "serif" ? "Georgia, serif" : "Arial, sans-serif";
    return `<text x="${mark.at[0]}" y="${mark.at[1]}" fill="${xml(mark.fill)}" font-size="${mark.size}" text-anchor="${mark.align ?? "start"}" font-family="${family}" font-weight="${mark.face === "strong" ? 700 : 400}">${xml(mark.text)}</text>`;
  }
  const ink = `fill="${xml(mark.fill ?? "none")}" stroke="${xml(mark.stroke ?? "none")}" stroke-width="${mark.weight ?? 1}"`;
  if (mark.kind === "circle") return `<circle cx="${mark.at[0]}" cy="${mark.at[1]}" r="${mark.radius}" ${ink}/>`;
  if (mark.kind === "rect") return `<rect x="${mark.at[0]}" y="${mark.at[1]}" width="${mark.width}" height="${mark.height}" rx="${mark.radius ?? 0}" ${ink}/>`;
  const d = mark.path.map(({ op, c }) => op.toUpperCase() + c.map(value => value.toFixed(2)).join(" ")).join(" ");
  return `<path d="${d}" ${ink}/>`;
}

export function exportFigureSvg(figure: Figure, title?: string, width = figure.width) {
  const height = width * figure.height / figure.width;
  const label = title ? `<title>${xml(title)}</title>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${figure.width} ${figure.height}" role="img">${label}<g stroke-linecap="round" stroke-linejoin="round">${figure.marks.map(svgMark).join("")}</g></svg>`;
}
