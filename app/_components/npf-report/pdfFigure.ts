import type { jsPDF } from "jspdf";
import type { Figure } from "./figure";

export function drawPdfFigure(pdf: jsPDF, figure: Figure, x: number, y: number, width: number) {
  const scale = width / figure.width;
  const px = (value: number) => x + value * scale;
  const py = (value: number) => y + value * scale;
  pdf.setLineCap("round");
  pdf.setLineJoin("round");
  for (const mark of figure.marks) {
    if (mark.kind === "text") {
      pdf.setTextColor(mark.fill).setFont(mark.face === "serif" ? "times" : "helvetica", mark.face === "strong" ? "bold" : "normal");
      pdf.setFontSize(mark.size * scale * pdf.internal.scaleFactor);
      pdf.text(mark.text, px(mark.at[0]), py(mark.at[1]), { align: mark.align === "middle" ? "center" : mark.align === "end" ? "right" : "left" });
      continue;
    }
    const ink = mark.fill && mark.stroke ? "FD" : mark.fill ? "F" : "S";
    if (mark.fill) pdf.setFillColor(mark.fill);
    if (mark.stroke) pdf.setDrawColor(mark.stroke).setLineWidth((mark.weight ?? 1) * scale);
    if (mark.kind === "circle") pdf.circle(px(mark.at[0]), py(mark.at[1]), mark.radius * scale, ink);
    if (mark.kind === "rect") pdf.roundedRect(px(mark.at[0]), py(mark.at[1]), mark.width * scale, mark.height * scale, mark.radius * scale, mark.radius * scale, ink);
    if (mark.kind === "path") {
      const commands = mark.path.map(({ op, c }) => ({ op, c: c.map((value, index) => index % 2 === 0 ? px(value) : py(value)) }));
      pdf.path(commands);
      if (ink === "FD") pdf.fillStroke();
      else if (ink === "F") pdf.fill();
      else pdf.stroke();
    }
  }
  return figure.height * scale;
}
