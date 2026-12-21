"use client";

import { useState, type CSSProperties } from "react";
import FigureSvg, { type FigureHotspot } from "../_components/npf-report/FigureSvg";
import { dimensionColors, type Figure } from "../_components/npf-report/figure";
import { fileDownload } from "../_components/npf-report/format";
import { dimensionScale, neuroMap, mapSelections, evidenceFigure, strategyFigure } from "../_components/npf-report/profileFigures";
import { signatureFigure, signatureSvg } from "../_components/npf-report/signature";
import { ReportSection } from "../_components/npf-report/visuals";
import styles from "../_components/npf-report/report.module.css";
import { products } from "./config";
import { contextFigure, formatNpf, lensFigure, overviewFigure, planLabels } from "./figures";
import type { NpfEvidence, NpfPresentation } from "./presentation";
import local from "./npf.module.css";

function Plot({ figure, hotspots, onSelect, caption }: { figure: Figure; hotspots?: FigureHotspot[]; onSelect?: (id: string) => void; caption?: string }) {
  return <figure className={styles.plot}><FigureSvg figure={figure} hotspots={hotspots} onSelect={onSelect} />{caption && <figcaption>{caption}</figcaption>}</figure>;
}
export function NpfEvidenceDetails({ items, title = "Visa frågor och svar" }: { items: readonly NpfEvidence[]; title?: string }) {
  return <details className={styles.disclosure}><summary>{title}<small>{items.map(item => item.id).join(" · ")}</small></summary>
    <ul className={styles.evidenceList}>{items.map(({ id, question, answer }) => <li key={id}><span><b>{id}</b> {question}</span><strong>{answer}</strong></li>)}</ul>
  </details>;
}
function Observations({ items }: { items: readonly NpfEvidence[] }) {
  return <dl className={styles.observationGrid}>{items.map(item => <div key={item.id}><dt>{item.label}</dt><dd>{item.answer}</dd></div>)}</dl>;
}

export default function NpfReport({ report, embedded = false }: { report: NpfPresentation; embedded?: boolean }) {
  const { axes, example, product, lenses, findings, strategies } = report;
  const data = products[product];
  const [axisId, setAxisId] = useState(axes[0].id);
  const [findingIndex, setFinding] = useState(0);
  const [download, setDownload] = useState<"ready" | "busy" | "error">("ready");
  const selected = axes.find(axis => axis.id === axisId) ?? axes[0];
  const finding = findings[findingIndex];
  const values = axes.map(axis => axis.value);
  const filename = product + "-" + (example?.slug ?? "min-rapport");
  const CoverHeading = embedded ? "h2" : "h1";
  const chapters = [
    { id: "neurokarta", title: "Neurokarta" }, { id: "dimensioner", title: "Dimensionsprofiler" },
    ...lenses, { id: "vardag", title: "Vardagen" }, { id: "kombinationer", title: "Mönster" },
    { id: "strategier", title: "Strategikarta" },
  ];
  async function savePdf() {
    setDownload("busy");
    try {
      const { createNpfPdf } = await import("./pdf");
      fileDownload(createNpfPdf(report).output("blob"), filename + ".pdf");
      setDownload("ready");
    } catch { setDownload("error"); }
  }
  return <article id="npf-premium-v2" className={styles.report} lang="sv-SE" data-nosnippet>
    <header className={`${styles.hero} ${local.reportHero}`}>
      <div className={styles.heroCopy}>
        <p className={styles.product}>{data.brand} / Personlig analys {example && <span>Fiktiv exempelprofil</span>}</p>
        <CoverHeading>{example?.name ?? `Din neuroprofil för ${data.brand}`}</CoverHeading>
        <p className={styles.heroIntro}>{report.level}</p>
        <div className={styles.heroMetrics}><div data-group={product}><span>Mönsterindex</span><strong>{formatNpf(report.index)} <small>/ 100</small></strong></div></div>
        <button type="button" className={styles.primary} onClick={savePdf} disabled={download === "busy"}>{download === "busy" ? "Skapar PDF…" : "↓ Ladda ned PDF"}</button>
        {download === "error" && <p role="alert">PDF-filen kunde inte skapas. Försök igen.</p>}
      </div>
      <figure className={styles.signatureFigure}>
        <FigureSvg className={styles.signature} figure={signatureFigure(values)} />
        <figcaption><div><strong>Din neurosignatur</strong><p>De sex områdena formar en grafisk signatur för just dina svar. Signaturen är en illustration.</p></div>
          <button type="button" onClick={() => fileDownload(new Blob([signatureSvg(values, "Neurosignatur")], { type: "image/svg+xml" }), filename + "-signatur.svg")}>Spara SVG</button></figcaption>
      </figure>
    </header>
    <nav className={styles.chapterNav} aria-label="Rapportens avsnitt">{chapters.map(({ id, title }) => <a key={id} href={"#" + id}>{title}</a>)}</nav>
    <div className={styles.body}>
      <section className={styles.overview} aria-labelledby="npf-overview">
        <div><p className={styles.eyebrow}>Din övergripande svarstolkning</p><h2 id="npf-overview">{report.profile}</h2><p>{report.profileCopy}</p></div>
        <div className={styles.summaryNote}><h3>{finding?.title ?? "Dina svar i sitt sammanhang"}</h3><p>{finding?.insight ?? report.levelCopy}</p><a href={finding ? "#kombinationer" : "#vardag"}>Läs fördjupningen ↓</a></div>
      </section>
      <ReportSection id="neurokarta" title="Din neurokarta" lead="Kartan visar alla sex delområden. Mönsterindexet hämtas från de fem första. Välj ett område för att läsa din tolkning.">
        <div className={styles.mapLayout}>
          <Plot figure={neuroMap(axes, formatNpf, selected.id)} hotspots={mapSelections(axes)} onSelect={setAxisId} />
          <div className={styles.mapOptions}>
            <fieldset><legend>Välj område</legend>{axes.map((axis, index) => <button key={axis.id} style={{ "--tone": dimensionColors[index] } as CSSProperties} aria-pressed={axis.id === selected.id}
              onClick={() => setAxisId(axis.id)} type="button"><span>{axis.short}</span><strong>{formatNpf(axis.value)}</strong></button>)}</fieldset>
            <div className={styles.mapReading} aria-live="polite"><h3>{selected.name}</h3><p>{selected.insight}</p><a href={"#skala-" + selected.id}>Se skalan ↓</a></div>
          </div>
        </div>
      </ReportSection>
      <ReportSection id="dimensioner" title="Sex individuella dimensionsprofiler" lead="Fem frågor per delområde. Skalorna visar den befintliga poängen. Läs svaren bakom varje tolkning.">
        <div className={styles.dimensionGrid}>{axes.map((axis, index) => <section id={"skala-" + axis.id} key={axis.id} className={styles.dimension}
          style={{ "--tone": dimensionColors[index] } as CSSProperties}>
          <header><span>{axis.level}</span><h3>{axis.name}</h3><span className={styles.visuallyHidden}>{formatNpf(axis.value)} av 100</span></header>
          <Plot figure={dimensionScale(axis, formatNpf)} />
          <p className={styles.interpretation}>{axis.insight}</p>
          {axis.highlights.length > 0 && <Observations items={axis.highlights} />}
          <NpfEvidenceDetails items={axis.evidence} />
        </section>)}</div>
      </ReportSection>
      {lenses.map(lens => <ReportSection id={lens.id} key={lens.id} title={lens.title} lead={lens.lead}>
        <div className={local.lensLayout}>
          <Plot figure={lensFigure(lens)} caption="Frekvenssteg från Aldrig till Mycket ofta." />
          <div><Observations items={lens.evidence} /><NpfEvidenceDetails items={lens.evidence} /></div>
        </div>
      </ReportSection>)}
      <ReportSection id="vardag" title="Vardagspåverkan och sammanhang" lead="Här visas de sista fem frågorna om sammanhanget för dina erfarenheter. De ligger utanför mönsterindexet.">
        <Plot figure={contextFigure(report)} />
        <div className={styles.columns}><div className={styles.proseNote}><h3>{report.impact.title}</h3><p>{report.impact.text}</p></div><div><Observations items={report.context} /><NpfEvidenceDetails items={report.context} /></div></div>
      </ReportSection>
      <ReportSection id="kombinationer" title="Personliga kombinationer" lead="Förbindelserna visar frågor som ingår i samma beskrivande svarsmönster. En kombination visas när varje ingående svar är Ofta eller Mycket ofta.">
        {finding ? <>
          <fieldset className={styles.pickLinks}><legend>Välj ett mönster</legend>{findings.map((item, index) => <button type="button" key={item.title} onClick={() => setFinding(index)} aria-pressed={index === findingIndex}><strong>{item.title}</strong><span>{item.evidence.length} svar</span></button>)}</fieldset>
          <div className={local.lensLayout}><Plot figure={evidenceFigure(finding.evidence, "Svar tillsammans")} /><div aria-live="polite"><h3>{finding.title}</h3><p>{finding.insight}</p><NpfEvidenceDetails items={finding.evidence} /></div></div>
        </> : <div className={local.lensLayout}><Plot figure={overviewFigure(report)} /><p className={styles.empty}>Här når ingen av de fördefinierade kombinationerna sin svarsnivå. Dimensionsprofilerna visar variationen i dina enskilda svar.</p></div>}
        <div className={styles.columns}>
          <div className={styles.proseNote}><h3>Vad helheten berättar</h3><p>{report.standout}</p><ul>{report.supporting.map(item => <li key={item}>{item}</li>)}</ul></div>
          <div className={styles.proseNote}><h3>Vad som nyanserar bilden</h3><ul>{report.lessClear.length ? report.lessClear.map(item => <li key={item}>{item}</li>) : <li>Profilen bygger på självskattning. En utredning bedömer också andra källor och möjliga förklaringar.</li>}</ul></div>
        </div>
      </ReportSection>
      <ReportSection id="strategier" title="Din strategikarta" lead="Prova en förändring i ett konkret sammanhang och följ sedan upp hur den fungerar för dig.">
        {strategies.length ? strategies.map(item => <div key={item.title} className={local.plan}>
          <h3>{item.title}</h3><Plot figure={strategyFigure(item.evidence, planLabels)} />
          <dl><div><dt>Prova</dt><dd>{item.action}</dd></div><div><dt>Följ upp</dt><dd>{item.observe}</dd></div></dl>
          <NpfEvidenceDetails items={item.evidence} title="Visa underlaget för strategin" />
        </div>) : <div className={styles.proseNote}><p>Inga svar inom de fem mönsterområdena når nivån för ett riktat förslag. Om du ändå vill utforska en situation kan du notera när den fungerar bra och vad som hjälper då.</p></div>}
      </ReportSection>
      <section className={styles.method}><h2>Så har resultatet räknats</h2><p>Fem enskilda svar per område, med 0–4 poäng per svar, räknas upp till en skala 0–100. Mönsterindexet är medelvärdet av de fem första delområdena. Självskattningen kan ge underlag för reflektion och kan inte användas för diagnos.</p><NpfEvidenceDetails items={report.items} title="Visa alla 30 frågor och svar" /></section>
    </div>
  </article>;
}
