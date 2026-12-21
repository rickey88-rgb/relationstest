import { column, createReportPdf, left, right } from "../_components/npf-report/pdfCanvas";
import { palette as p } from "../_components/npf-report/figure";
import { dimensionScale, evidenceFigure, neuroMap, strategyFigure } from "../_components/npf-report/profileFigures";
import { signatureFigure } from "../_components/npf-report/signature";
import { products } from "./config";
import { contextFigure, formatNpf, lensFigure, overviewFigure, planLabels } from "./figures";
import type { NpfEvidence, NpfPresentation } from "./presentation";

export function createNpfPdf(report: NpfPresentation) {
  const product = products[report.product].brand;
  const title = report.example?.name ?? `Din neuroprofil för ${product}`;
  const { pdf, font, measure, text, rule, sheet, plot } = createReportPdf(
    product + " - " + title, "Personlig självskattning", product + " / PERSONLIG ANALYS", "sv",
  );
  function refs(items: readonly NpfEvidence[], y: number) {
    return text("Frågeunderlag  " + items.map(item => item.id).join("  /  "), left, y, column, { size: 8.5, color: p.green, face: "strong" });
  }
  function note(label: string, value: string, x: number, y: number, width: number) {
    const next = text(label, x, y, width, { size: 16, face: "serif" });
    return text(value, x, next + 1, width, { color: p.muted });
  }
  function observations(items: readonly NpfEvidence[], y: number) {
    items.forEach((item, index) => {
      const row = y + index * 6.7;
      text(item.label, left + 10, row, 109, { size: 9.5 });
      text(item.answer, left + 128, row, 42, { size: 9.5, color: p.green, face: "strong" });
      text(item.id, left, row, 10, { size: 8, color: p.muted });
    });
    return y + items.length * 6.7;
  }
  const cover = signatureFigure(report.axes.map(axis => axis.value));
  pdf.setFillColor(p.forest).rect(0, 0, 210, 297, "F");
  text(product.toUpperCase() + " / PERSONLIG ANALYS", left, 22, column, { size: 9, face: "strong", color: p.pale });
  rule(28, p.green);
  const titleEnd = text(title, left, 49, column, { size: 39, face: "serif", color: p.paper });
  text(report.example ? "Fiktiv exempelprofil" : "Nästa generations NPF-tester", left, titleEnd + 4, column, { size: 11, color: p.pale });
  plot(cover, 81, 151);
  text("Din neurosignatur", left, 237, column, { size: 10, color: p.pale, face: "strong" });
  rule(243, p.green);
  text("Mönsterindex", left, 253, 80, { size: 10, color: p.pale });
  text(formatNpf(report.index) + " / 100", left, 267, 80, { size: 29, face: "serif", color: p.accent });
  text(report.level, 103, 254, 90, { size: 15, face: "serif", color: p.paper });

  let y = sheet("Neurokarta", "Din neurokarta", "Alla sex områden har samma skala. De fem första ligger till grund för mönsterindexet.");
  y = plot(neuroMap(report.axes, formatNpf), y, 168) + 10;
  y = note(report.profile, report.profileCopy, left, y, column);
  text("Självskattning för reflektion. Resultatet kan inte användas för diagnos.", left, y + 4, column, { size: 9, color: p.muted });

  for (let index = 0; index < report.axes.length; index += 2) {
    const pair = report.axes.slice(index, index + 2);
    y = sheet("Dimensionsprofiler", pair.map(axis => axis.short).join(" / "), "Fem frågor per område. Siffrorna visar hur du skattade de erfarenheter frågorna beskriver.");
    pair.forEach((axis, offset) => {
      if (offset > 0) rule(y - 3);
      y = text(axis.name, left, y + 4, column, { size: 19, face: "serif" });
      y = plot(dimensionScale(axis, formatNpf), y + 1) + 7;
      y = note(axis.level, axis.insight, left, y, column);
      y = refs(axis.evidence, y + 1) + 6;
    });
  }

  for (const lens of report.lenses) {
    y = sheet("Funktionsområden", lens.title, lens.lead);
    y = plot(lensFigure(lens), y, 170) + 9;
    y = observations(lens.evidence, y);
    refs(lens.evidence, y + 3);
  }
  y = sheet("Vardagspåverkan", "Vardagen och historiken", "De sista fem frågorna ger sammanhang. De ingår inte i mönsterindexet.");
  y = plot(contextFigure(report), y, 166) + 8;
  y = note(report.impact.title, report.impact.text, left, y, column);
  refs(report.context, y + 3);

  if (!report.findings.length) {
    y = sheet("Kombinationsanalys", "Så fördelar sig dina svar", "Ingen av kombinationerna nådde nivån Ofta i alla sina frågor.");
    y = plot(overviewFigure(report), y, 172) + 9;
    note("Det som framträder", report.standout, left, y, column);
  }
  for (let index = 0; index < report.findings.length; index += 2) {
    y = sheet("Kombinationsanalys", "Personliga kombinationer",
      "Linjerna visar vilka svar som ingår i samma mönster. Varje ingående svar är Ofta eller Mycket ofta.");
    for (const finding of report.findings.slice(index, index + 2)) {
      y = note(finding.title, finding.insight, left, y + 4, column);
      y = plot(evidenceFigure(finding.evidence, "Svar tillsammans"), y, 162) + 6;
      y = refs(finding.evidence, y) + 5;
    }
  }
  y = sheet("Personlig insikt", "Läs helheten i sitt sammanhang", report.standout);
  y = plot(overviewFigure(report), y, 166) + 10;
  let leftY = text("Det som framträder", left, y, 80, { size: 16, face: "serif" });
  let rightY = text("Det som nyanserar", 111, y, 82, { size: 16, face: "serif" });
  for (const item of report.supporting.length ? report.supporting : [report.levelCopy]) leftY = text(item, left, leftY + 2, 80, { size: 9.6, color: p.muted });
  for (const item of report.lessClear.length ? report.lessClear : ["Självskattningen beskriver dina svar. Orsaker behöver bedömas separat."]) rightY = text(item, 111, rightY + 2, 82, { size: 9.6, color: p.muted });

  y = sheet("Handlingsplan", "Din strategikarta", "Välj en förändring i ett konkret sammanhang och följ sedan upp hur den fungerar för dig.");
  if (!report.strategies.length) {
    y = plot(overviewFigure(report), y, 166) + 8;
    note("Välj det som är relevant i din vardag", "Inga svar nådde nivån för ett riktat förslag. Du kan ändå reflektera över när en viss situation fungerar bra och vad som hjälper då.", left, y, column);
  }
  report.strategies.forEach(item => {
    const figure = strategyFigure(item.evidence, planLabels);
    const width = 158;
    const title = measure(item.title, column, { size: 17, face: "serif" });
    const action = measure(item.action, 82);
    const check = measure(item.observe, 84);
    const needed = title.lines.length * title.pitch + figure.height * width / figure.width
      + Math.max(action.lines.length * action.pitch, check.lines.length * check.pitch) + 24;
    if (y + needed > 272) y = sheet("Handlingsplan", "Fler grepp att prova");
    y = text(item.title, left, y, column, { size: 17, face: "serif" });
    y = plot(figure, y + 2, width) + 6;
    const tried = note("Prova", item.action, left, y, 82);
    const observe = note("Följ upp", item.observe, 109, y, 84);
    y = refs(item.evidence, Math.max(tried, observe) + 1) + 6;
  });

  for (let index = 0; index < report.items.length; index += 10) {
    y = sheet("Underlag", "Frågor och svar", "ID:n återkommer i rapportens figurer. Här finns de fullständiga frågorna och dina svar.");
    for (const item of report.items.slice(index, index + 10)) {
      text(item.id, left, y, 11, { size: 9, face: "strong", color: p.green });
      text(item.answer, 155, y, 38, { size: 9.5, face: "strong" });
      const row = measure(item.question, 120, { size: 9.4 });
      text(item.question, 30, y, 120, { size: 9.4, color: p.muted });
      y += Math.max(12, row.lines.length * row.pitch + 5);
      rule(y - 4);
    }
    if (index === 20) text("Metod. Svaren får 0–4 poäng. Varje delområde omvandlas till 0–100 från fem frågor. De fem första delområdenas medelvärde bildar mönsterindexet.", left, y + 4, column, { size: 9.4, color: p.muted });
  }
  for (let page = 1; page <= pdf.getNumberOfPages(); page++) {
    pdf.setPage(page);
    font({ size: 8, color: page === 1 ? p.pale : p.muted });
    pdf.text("RELATIONSVARNING / NPF", left, 286);
    pdf.text(`${page} / ${pdf.getNumberOfPages()}`, right, 286, { align: "right" });
  }
  return pdf;
}
