import { jsPDF } from "jspdf";
import { palette as p, type Figure } from "./figure";
import { drawPdfFigure } from "./pdfFigure";
export const left = 17;
export const right = 193;
export const column = right - left;
type TypeStyle = { size?: number; color?: string; face?: "body" | "serif" | "strong" };

function printable(value: string) {
  return value.replace(/[–—−‑]/g, "-").replace(/[‘’]/g, "'").replace(/[“”]/g, '"');
}


export function createReportPdf(title: string, subject: string, product: string, locale: "sv" | "nb") {
  const pdf = new jsPDF({ format: "a4", unit: "mm", compress: true, putOnlyUsedFonts: true });
  pdf.setProperties({ title, creator: "Relationsvarning", subject });
  pdf.setLanguage(locale);

  function font({ size = 10.5, color = p.ink, face = "body" }: TypeStyle = {}) {
    pdf.setFont(face === "serif" ? "times" : "helvetica", face === "strong" ? "bold" : "normal").setFontSize(size).setTextColor(color);
  }

  function measure(value: string, width: number, style: TypeStyle = {}) {
    const size = style.size ?? 10.5;
    font(style);
    const lines: string[] = pdf.splitTextToSize(printable(value), width);
    return { lines, pitch: size * (style.face === "serif" ? .40 : .46) };
  }

  function text(value: string, x: number, y: number, width: number, style: TypeStyle = {}) {
    const { lines, pitch } = measure(value, width, style);
    lines.forEach((line, index) => pdf.text(line, x, y + index * pitch));
    return y + pitch * lines.length;
  }

  function rule(y: number, color = "#CFD9E7") {
    pdf.setLineWidth(.3).setDrawColor(color).line(left, y, right, y);
  }

  function sheet(chapter: string, heading = chapter, lead?: string) {
    pdf.addPage();
    pdf.setFillColor(p.paper).rect(0, 0, 210, 297, "F");
    font({ size: 8, color: p.muted, face: "strong" });
    pdf.text(printable(product), left, 16);
    pdf.text(printable(chapter), right, 16, { align: "right" });
    rule(21);
    const next = text(heading, left, 40, column, { size: 34, face: "serif" });
    return lead ? text(lead, left, next, column, { color: p.muted }) + 5 : next + 1;
  }

  function plot(figure: Figure, y: number, width = column, x = left + (column - width) / 2) {
    return y + drawPdfFigure(pdf, figure, x, y, width);
  }


  return { pdf, font, measure, text, rule, sheet, plot };
}
