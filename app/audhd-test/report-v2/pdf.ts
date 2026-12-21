import { column, createReportPdf, left, right } from "../../_components/npf-report/pdfCanvas";
import { reportNumber } from "../../_components/npf-report/format";
import { box, dimensionColors, label, palette as p, type Figure } from "../../_components/npf-report/figure";
import { signatureFigure } from "../../_components/npf-report/signature";
import { comparisonText, copy } from "./copy";
import { editorial } from "./editorial";
import { dimensionScale, doubleProfile, evidenceFigure, frequencyFigure, impactSummary, interactionMap, maskingFigure, neuroMap, strategyFigure } from "./figures";
import type { AudhdPresentation, Evidence } from "./presentation";

export function createAudhdPdf(report: AudhdPresentation) {
  const language = copy[report.market];
  const edit = editorial[report.market];
  const format = (value: number) => reportNumber(value, report.locale);
  const title = report.example?.name ?? language.hero;
  const { pdf, font, measure, text, rule, sheet, plot } = createReportPdf("AuDHD - " + title, language.printTitle, language.product, report.market === "no" ? "nb" : "sv");

  function refs(items: readonly Evidence[], x: number, y: number, width = column) {
    return text(`${edit.basis}  ${items.map(item => item.id).join("  /  ")}`, x, y, width, { size: 8.4, color: p.green, face: "strong" });
  }

  function brief(heading: string, copy: string, x: number, y: number, width: number) {
    const after = text(heading, x, y, width, { size: 16, face: "serif" });
    return text(copy, x, after + 1, width, { color: p.muted });
  }

  pdf.setFillColor(p.forest).rect(0, 0, 210, 297, "F");
  text(language.product.toUpperCase(), left, 22, column, { size: 9, color: p.pale, face: "strong" });
  rule(28, "#6487B4");
  const coverTitleEnd = text(title, left, 52, column, { size: 40, color: p.paper, face: "serif" });
  text(report.example ? language.sample : language.signMethod, left, coverTitleEnd + 2, column, { color: p.pale });
  plot(signatureFigure(report.axes.map(axis => axis.value)), 78, 151);
  text(language.signature, left, 239, column, { size: 10, color: p.pale, face: "strong" });
  rule(244, "#6487B4");
  const channels = [language.adhd, language.autism];
  channels.forEach((name, index) => {
    const x = index ? 109 : left;
    text(name, x, 252, 81, { size: 10, color: p.pale });
    text(format(report.indices[index]) + " / 100", x, 268, 81, { size: 27, color: index ? p.lilac : p.lime, face: "serif" });
  });

  let y = sheet(language.map, language.map, edit.mapGuide);
  y = plot(neuroMap(report.axes, format), y, column) + 10;
  y = text(report.profile, left, y, column, { size: 21, face: "serif" }) + 1;
  if (report.findings[0]) {
    const { title: firstTitle, observation } = report.findings[0];
    y = brief(firstTitle, observation, left, y + 3, column);
  }
  text(language.selfReport, left, y + 5, column, { size: 9, color: p.muted });

  for (let index = 0; index < report.axes.length; index += 2) {
    const pair = report.axes.slice(index, index + 2);
    y = sheet(edit.dimensions, pair.map(axis => axis.short).join(" / "), edit.dimensionIntro);
    pair.forEach((axis, position) => {
      if (position) {
        rule(y + 1);
        y += 14;
      }
      const color = dimensionColors[index + position];
      pdf.setFillColor(color).roundedRect(left, y - 4, 17, 3, 1, 1, "F");
      y = text(axis.name, left, y + 9, column, { size: 20, face: "serif" });
      text(axis.level, left, y + 1, column, { size: 9, color: p.muted, face: "strong" });
      y = plot(dimensionScale(axis, format), y + 6) + 7;
      y = text(axis.insight, left, y, column, { color: p.muted });
      if (axis.highlights.length) {
        y = text(edit.strongest, left, y + 2, column, { size: 9, face: "strong", color: p.green });
        axis.highlights.forEach((item, n) => {
          const x = left + (n ? 90 : 0);
          text(`${item.label} · ${item.answer}`, x, y + 2, 84, { size: 9.4, color: p.ink });
        });
        y += 12;
      }
      y = refs(axis.evidence, left, y + 1);
    });
  }

  y = sheet(language.double, language.double, language.doubleIntro);
  y = plot(doubleProfile(report, format), y) + 9;
  y = text(comparisonText(report.indices, report.indexLevels, report.market, format), left, y, column, { face: "strong" }) + 5;
  y = Math.max(...report.profileNotes.map((note, index) => brief(note.label, note.text, left + 90 * index, y, 81)));
  text(language.selfReport, left, y + 8, column, { size: 9, color: p.muted });

  y = sheet(language.interactions, language.interactions, edit.linkGuide);
  if (report.frictions.length) {
    y = plot(interactionMap(report.frictions), y) + 13;
    for (const item of report.frictions) {
      y = text(`${item.id}  ${item.sides.join(" / ")}  ·  ${item.answer.answer}`, left, y, column, { size: 10, face: "strong" });
      y = refs([item.answer, ...item.related], left, y + 1) + 2;
    }
  } else {
    const empty: Figure = { width: 650, height: 100, marks: [
      box([0, 0], 650, 100, { fill: p.forest }, 14),
      label([325, 61], language.itemList, 26, p.paper, "middle", "serif"),
    ] };
    y = plot(empty, y) + 11;
    text(language.none, left, y, column, { color: p.muted });
  }

  y = sheet(language.sensory, language.sensory, edit.scaleGuide);
  y = plot(frequencyFigure(report.sensory, edit.senses, "sensory"), y) + 11;
  const sensory = report.axes[4];
  y = brief(sensory.name, sensory.insight, left, y, column);
  if (sensory.highlights.length) {
    y = text(sensory.highlights.map(item => `${item.label} · ${item.answer}`).join(" / "), left, y + 3, column, { face: "strong" });
  }
  refs(report.sensory, left, y + 5);

  y = sheet(language.masking, language.masking, language.maskingIntro);
  y = plot(maskingFigure(report.masking, edit.masking), y) + 10;
  y = brief(report.maskingAnalysis.title, report.maskingAnalysis.text, left, y, column) + 5;
  pdf.setFillColor("#F0E7DA").roundedRect(left, y, column, 32, 3, 3, "F");
  text(edit.energy, left + 7, y + 11, 150, { size: 12, face: "strong" });
  text(report.energy.answer, left + 7, y + 23, 150, { size: 21, face: "serif" });
  refs([...report.masking, report.energy], left, y + 43);

  y = sheet(language.life, language.life, edit.impactGuide);
  y = plot(impactSummary(report, format), y) + 8;
  y = text(report.impact.text, left, y, column, { color: p.muted }) + 4;
  y = text(edit.impactDomains, left, y, column, { size: 18, face: "serif" });
  y = plot(frequencyFigure(report.everydayEvidence, edit.impact, "impact"), y + 2, 151) + 7;
  refs([...report.everydayEvidence, ...report.impactEvidence], left, y);

  for (let offset = 0; offset < Math.max(1, report.findings.length); offset += 3) {
    const title = offset > 0 ? `${language.findings} · forts.` : language.findings;
    y = sheet(language.findings, title, offset === 0 ? edit.ruleGuide : undefined);
    const findings = report.findings.slice(offset, offset + 3);
    if (!findings.length) text(language.findingEmpty, left, y, column);
    findings.forEach((finding, index) => {
      if (index) { rule(y); y += 10; }
      y = text(finding.title, left, y, column, { size: 19, face: "serif" }) + 1;
      y = text(finding.observation, left, y, column, { size: 10, color: p.muted }) + 4;
      y = plot(evidenceFigure(finding.evidence, edit.basis), y, 165, left) + 7;
    });
  }

  y = sheet(edit.plan, edit.plan, language.strategiesIntro);
  if (!report.strategies.length) text(language.noStrategy, left, y, column);
  for (const strategy of report.strategies) {
    y = text(strategy.title, left, y, column, { size: 18, face: "serif" });
    y = plot(strategyFigure(strategy.evidence, [edit.start, language.try, language.observe]), y + 1) + 7;
    const trying = brief(language.try, strategy.action, left, y, 83);
    const observing = brief(language.observe, strategy.check, 108, y, 85);
    y = Math.max(trying, observing) + 7;
  }

  const appendix = report.axes.flatMap(axis => axis.evidence).concat(report.followupEvidence);
  let pageHasRows = false;
  function appendixSheet() {
    pageHasRows = false;
    return sheet(edit.appendix, edit.appendix, edit.appendixLead);
  }
  y = appendixSheet();
  for (const item of appendix) {
    const question = measure(item.question, 117, { size: 8.8 });
    const answer = measure(item.answer, 42, { size: 8.5, face: "strong" });
    const pitch = Math.max(question.lines.length * question.pitch, answer.lines.length * answer.pitch) + 2.4;
    if (y + pitch > 273 && pageHasRows) y = appendixSheet();
    pdf.setDrawColor("#CFD9E7").setLineWidth(.19).line(left, y - 3.7, right, y - 3.7);
    text(item.id, left, y, 12, { size: 8, color: p.green, face: "strong" });
    text(item.question, 30, y, 117, { size: 8.8, color: p.muted });
    text(item.answer, 151, y, 42, { size: 8.5, face: "strong" });
    y += pitch;
    pageHasRows = true;
  }
  const closing = [report.development.text, ...report.nuances, language.limitation];
  const closingHeight = closing.reduce((size, item) => {
    const block = measure(item, column, { size: 9 });
    return size + block.lines.length * block.pitch + 2;
  }, 13);
  y = y + closingHeight > 276 ? sheet(language.method) : text(language.method, left, y + 6, column, { size: 16, face: "serif" });
  for (const item of closing) y = text(item, left, y, column, { size: 9, color: p.muted }) + 2;

  const pageCount = pdf.getNumberOfPages();
  for (let page = 1; page <= pageCount; page += 1) {
    pdf.setPage(page);
    const color = page === 1 ? "#B8C9DF" : p.muted;
    rule(282, color);
    font({ size: 8, color });
    pdf.text("Relationsvarning", left, 288);
    pdf.text(`${language.page} ${page} / ${pageCount}`, right, 288, { align: "right" });
  }
  return pdf;
}
