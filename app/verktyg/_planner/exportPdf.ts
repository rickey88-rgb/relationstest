import { jsPDF } from "jspdf";
import { colors, iconLines, plannerNames, type Schedule } from "./model";
import { printFilename, printSections, type PrintOptions, type PrintRow } from "./printModel";
import { downloadLocal } from "./useWorkspace";

const ink = "#1d3146";
const secondary = "#435260";
const line = "#cbd4d7";
const margin = 15;

async function pdfFont(weight: "Regular" | "Bold") {
  const file = `NotoSans-${weight}.ttf`;
  const response = await fetch(`/verktyg/fonts/${file}`);
  if (!response.ok) throw new Error("Kunde inte ladda PDF-typsnittet.");
  const blob = await response.blob();
  return new Promise<{ file: string; base64: string }>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => resolve({ file, base64: String(reader.result).split(",")[1] });
    reader.readAsDataURL(blob);
  });
}

const flatten = (value: string) => value.replace(/\s+/gu, " ").trim().replace(/[‐‑‒–—]/gu, "-");

export async function exportPdf(schedule: Schedule, options: PrintOptions) {
  const [regular, bold] = await Promise.all([pdfFont("Regular"), pdfFont("Bold")]);
  const pdf = new jsPDF({ orientation: options.orientation, format: "a4", unit: "mm", compress: true, putOnlyUsedFonts: true });
  for (const [font, style] of [[regular, "normal"], [bold, "bold"]] as const) {
    pdf.addFileToVFS(font.file, font.base64);
    pdf.addFont(font.file, "Noto", style);
  }
  pdf.setProperties({ title: schedule.title, subject: plannerNames[schedule.kind], ...(options.source ? { author: "Relationsvarning.se" } : {}) });
  const width = pdf.internal.pageSize.getWidth();
  const height = pdf.internal.pageSize.getHeight();
  const bottom = height - 17;
  const columns = options.orientation === "landscape" ? 2 : 1;
  const gap = 9;
  const full = width - 2 * margin;
  const colWidth = (full - (columns - 1) * gap) / columns;
  const ground = options.colors ? ink : "#161616";
  const muted = options.colors ? secondary : "#454545";
  const border = options.colors ? line : "#c2c2c2";
  let y = 0;
  let top = 0;
  let column = 0;
  let x = margin;

  function font(size: number, weight: "normal" | "bold" = "normal", color = ground) {
    pdf.setFont("Noto", weight);
    pdf.setFontSize(size);
    pdf.setTextColor(color);
  }

  function header(first: boolean) {
    font(9, "bold", muted);
    pdf.text(plannerNames[schedule.kind], margin, 17);
    font(first ? 23 : 15, "bold");
    const titleLines: string[] = pdf.splitTextToSize(flatten(schedule.title), full);
    const lineHeight = first ? 10 : 6.8;
    titleLines.forEach((titleLine, index) => pdf.text(titleLine, margin, 29 + index * lineHeight));
    y = 34 + titleLines.length * lineHeight;
    pdf.setDrawColor(border);
    pdf.line(margin, y - 4, width - margin, y - 4);
  }

  function advancePage() {
    pdf.addPage();
    column = 0;
    x = margin;
    header(false);
    top = y;
  }

  function advanceColumn(required: number) {
    if (column + 1 < columns && top + required <= bottom) {
      column += 1;
      x = margin + column * (colWidth + gap);
      y = top;
    } else advancePage();
  }

  function lead(label: string, value: string) {
    if (!value.trim()) return;
    if (y + 12 > bottom) advancePage();
    font(10, "bold");
    pdf.text(label, margin, y);
    y += 6;
    font(9.5);
    const text: string[] = pdf.splitTextToSize(flatten(value), full);
    for (const row of text) {
      if (y + 5 > bottom) { advancePage(); font(9.5); }
      pdf.text(row, margin, y);
      y += 4.7;
    }
    y += 4;
  }

  function heading(title: string) {
    pdf.setFillColor(options.colors ? "#eaf1f0" : "#efefef");
    pdf.roundedRect(x, y, colWidth, 9, 1.5, 1.5, "F");
    font(11, "bold");
    pdf.text(title, x + 3, y + 6);
    y += 11;
  }

  function measure(row: PrintRow) {
    font(10, "bold");
    const title: string[] = pdf.splitTextToSize(flatten(row.item.title), colWidth - 24);
    font(8.5, "normal", muted);
    const caption: string[] = row.caption ? pdf.splitTextToSize(flatten(row.caption), colWidth - 24) : [];
    const note: string[] = row.item.note ? pdf.splitTextToSize(flatten(row.item.note), colWidth - 24) : [];
    return { title, caption, note, height: Math.max(12, 4 + 4.6 * title.length + 4.2 * (caption.length + note.length)) };
  }

  function draw(row: PrintRow, layout: ReturnType<typeof measure>) {
    const { item } = row;
    const color = colors.find(({ id }) => id === item.color) ?? colors[0];
    pdf.setLineWidth(.25);
    pdf.setDrawColor(muted);
    pdf.roundedRect(x + 2, y + 3, 4, 4, .35, .35);
    if (item.status === "done") {
      pdf.line(x + 2.8, y + 5.1, x + 3.7, y + 6.1);
      pdf.line(x + 3.7, y + 6.1, x + 5.3, y + 4.3);
    } else if (item.status === "skipped") pdf.line(x + 3, y + 5, x + 5, y + 5);
    pdf.setFillColor(options.colors ? color.paper : "#efefef");
    pdf.roundedRect(x + 9, y + 1.5, 7.5, 7.5, 1.3, 1.3, "F");
    pdf.setDrawColor(options.colors ? color.ink : "#222222");
    pdf.setLineCap("round");
    pdf.setLineWidth(.32);
    for (const path of iconLines[item.icon]) {
      for (let i = 1; i < path.length; i++) {
        const [a, b] = path[i - 1];
        const [c, d] = path[i];
        pdf.line(x + 9 + a / 3.2, y + 1.5 + b / 3.2, x + 9 + c / 3.2, y + 1.5 + d / 3.2);
      }
    }
    let cursor = y + 4.8;
    font(10, "bold");
    for (const text of layout.title) { pdf.text(text, x + 20, cursor); cursor += 4.6; }
    font(8.5, "normal", muted);
    for (const text of [...layout.caption, ...layout.note]) { pdf.text(text, x + 20, cursor); cursor += 4.2; }
    y += layout.height;
    pdf.setLineWidth(.2);
    pdf.setDrawColor(border);
    pdf.line(x + 1, y, x + colWidth - 1, y);
  }

  header(true);
  lead("Veckomål", schedule.goal);
  lead("Anteckningar", schedule.note);
  if (y + 30 > bottom) advancePage();
  top = y;
  for (const section of printSections(schedule)) {
    const first = section.rows[0] ? measure(section.rows[0]).height : 10;
    if (y + 11 + first > bottom) advanceColumn(11 + first);
    heading(section.title);
    if (!section.rows.length) {
      font(9, "normal", muted);
      pdf.text("Inga aktiviteter", x + 3, y + 5);
      y += 10;
    }
    for (const row of section.rows) {
      const layout = measure(row);
      if (y + layout.height > bottom) { advanceColumn(11 + layout.height); heading(`${section.title} (forts.)`); }
      draw(row, layout);
    }
    y += 5;
  }

  for (let page = 1; page <= pdf.getNumberOfPages(); page++) {
    pdf.setPage(page);
    pdf.setDrawColor(border);
    pdf.line(margin, height - 13, width - margin, height - 13);
    font(8, "normal", muted);
    if (options.source) pdf.text("Relationsvarning.se", margin, height - 7.5);
    pdf.text(`${page} / ${pdf.getNumberOfPages()}`, width - margin, height - 7.5, { align: "right" });
  }
  downloadLocal(pdf.output("blob"), printFilename(schedule));
}
