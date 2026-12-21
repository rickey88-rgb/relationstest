"use client";

import { useState, type CSSProperties } from "react";
import FigureSvg, { type FigureHotspot } from "../../_components/npf-report/FigureSvg";
import { palette, dimensionColors, type Figure } from "../../_components/npf-report/figure";
import { ReportSection } from "../../_components/npf-report/visuals";
import { fileDownload, reportNumber } from "../../_components/npf-report/format";
import { signatureFigure, signatureSvg } from "../../_components/npf-report/signature";
import styles from "../../_components/npf-report/report.module.css";
import { comparisonText, copy } from "./copy";
import { editorial } from "./editorial";
import { dimensionScale, doubleProfile, evidenceFigure, frequencyFigure, frictionSelections, impactSummary, interactionMap, mapSelections, maskingFigure, neuroMap, strategyFigure } from "./figures";
import type { AudhdPresentation, Evidence } from "./presentation";

function AnswerList({ items }: { items: readonly Evidence[] }) {
  return <ul className={styles.evidenceList}>{items.map(({ id, question, answer }) =>
    <li key={id}><span><b>{id}</b> {question}</span><strong>{answer}</strong></li>
  )}</ul>;
}

function EvidenceDetails({ items, title }: { items: readonly Evidence[]; title: string }) {
  return <details className={styles.disclosure}><summary>{title} <small>{items.map(item => item.id).join(" · ")}</small></summary><AnswerList items={items} /></details>;
}

function ObservationGrid({ items, names }: { items: readonly Evidence[]; names?: readonly string[] }) {
  return <dl className={styles.observationGrid}>{items.map((item, index) =>
    <div key={item.id}><dt>{names?.[index] ?? item.label}</dt><dd>{item.answer}</dd></div>
  )}</dl>;
}

function Plot({ figure, caption, hotspots, onSelect }: { figure: Figure; caption?: string; hotspots?: readonly FigureHotspot[]; onSelect?: (id: string) => void }) {
  return <figure className={styles.plot}><FigureSvg figure={figure} hotspots={hotspots} onSelect={onSelect} />{caption && <figcaption>{caption}</figcaption>}</figure>;
}

export default function AudhdReportV2({ report, compact = false, embedded = false }: { report: AudhdPresentation; compact?: boolean; embedded?: boolean }) {
  const { market, locale, example, axes, indices } = report;
  const text = copy[market];
  const edit = editorial[market];
  const format = (value: number) => reportNumber(value, locale);
  const [selected, setSelected] = useState(axes[0].id);
  const [selectedFriction, setSelectedFriction] = useState<string | undefined>(report.frictions[0]?.id);
  const [downloadState, setDownloadState] = useState<"ready" | "busy" | "error">("ready");
  const active = axes.find(axis => axis.id === selected) ?? axes[0];
  const friction = report.frictions.find(item => item.id === selectedFriction) ?? report.frictions[0];
  const values = axes.map(axis => axis.value);
  const channels = [
    { group: "adhd", name: text.adhd, value: indices[0], note: report.profileNotes[0] },
    { group: "autism", name: text.autism, value: indices[1], note: report.profileNotes[1] },
  ] as const;
  const chapters = [
    ["profil", text.map], ["dimensioner", edit.dimensions], ["dubbelprofil", text.double], ["friktion", text.interactions],
    ["sensorik", text.sensory], ["maskering", text.masking], ["vardag", text.life], ["monster", text.findings], ["strategier", edit.plan],
  ] as const;
  const fileStem = `audhd-${example?.slug ?? "min-rapport"}${market === "no" ? "-nb" : ""}`;
  const CoverHeading = embedded ? "h2" : "h1";

  function downloadSignature() {
    fileDownload(new Blob([signatureSvg(values, text.decorative)], { type: "image/svg+xml;charset=utf-8" }), fileStem + "-signatur.svg");
  }

  async function downloadPdf() {
    setDownloadState("busy");
    try {
      const { createAudhdPdf } = await import("./pdf");
      fileDownload(createAudhdPdf(report).output("blob"), fileStem + ".pdf");
      setDownloadState("ready");
    } catch {
      setDownloadState("error");
    }
  }

  return <article id="audhd-premium-v2" className={styles.report} data-compact={compact || undefined} lang={locale}>
    <header className={styles.hero}>
      <div className={styles.heroCopy}>
        <p className={styles.product}>{text.product}{example && <span>{text.sample}</span>}</p>
        <CoverHeading>{example?.name ?? text.hero}</CoverHeading>
        <p className={styles.heroIntro}>{text.heroText}</p>
        <div className={styles.heroMetrics}>
          {channels.map(({ group, name, value }) => <div data-group={group} key={group}><span>{name}</span><strong>{format(value)} <small>/ 100</small></strong></div>)}
        </div>
        <button className={styles.primary} type="button" disabled={downloadState === "busy"} onClick={downloadPdf}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg>
          {downloadState === "busy" ? text.exporting : text.download}
        </button>
        {downloadState === "error" && <p role="alert">{text.exportError}</p>}
      </div>
      <figure className={styles.signatureFigure}>
        <FigureSvg className={styles.signature} figure={signatureFigure(values)} />
        <figcaption><div><strong>{text.signature}</strong><p>{text.signMethod}</p></div><button type="button" onClick={downloadSignature}>{text.exportSignature}</button></figcaption>
      </figure>
    </header>

    <nav className={styles.chapterNav} aria-label={text.navigation}>
      {chapters.map(([id, title]) => <a key={id} href={`#${id}`}>{title}</a>)}
    </nav>

    <div className={styles.body}>
      <section className={styles.overview} aria-labelledby="audhd-profile-title">
        <div><p className={styles.eyebrow}>{text.summary}</p><h2 id="audhd-profile-title">{report.profile}</h2><p>{text.selfReport}</p></div>
        {report.findings[0] && <div className={styles.summaryNote}>
          <h3>{report.findings[0].title}</h3>
          <p>{report.findings[0].observation}</p>
          <a href="#monster">{text.findings} <span aria-hidden="true">↓</span></a>
        </div>}
      </section>

      <ReportSection id="profil" title={text.map} lead={edit.mapGuide}>
        <div className={styles.mapLayout}>
          <Plot figure={neuroMap(axes, format, active.id)} hotspots={mapSelections(axes)} onSelect={id => {
            const axis = axes.find(item => item.id === id);
            if (axis) setSelected(axis.id);
          }} />
          <div className={styles.mapOptions}>
            <fieldset>
              <legend>{text.mapLabel}</legend>
              {axes.map((axis, index) => <button key={axis.id} type="button" aria-pressed={axis.id === active.id}
                style={{ "--tone": dimensionColors[index] } as CSSProperties} onClick={() => setSelected(axis.id)}>
                <span>{axis.short}</span><strong>{format(axis.value)}</strong>
              </button>)}
            </fieldset>
            <div className={styles.mapReading} aria-live="polite">
              <h3>{active.name}</h3><p>{active.insight}</p><a href={`#dimension-${active.id}`}>{text.score} <span aria-hidden="true">↓</span></a>
            </div>
          </div>
        </div>
      </ReportSection>

      <ReportSection id="dimensioner" title={edit.dimensions} lead={edit.dimensionIntro}>
        <div className={styles.dimensionGrid}>
          {axes.map((axis, index) => <section id={`dimension-${axis.id}`} key={axis.id} className={styles.dimension}
            style={{ "--tone": dimensionColors[index] } as CSSProperties}>
            <header><span>{axis.level}</span><h3>{axis.name}</h3><span className={styles.visuallyHidden}>{format(axis.value)} / 100</span></header>
            <Plot figure={dimensionScale(axis, format)} />
            <p className={styles.interpretation}>{axis.insight}</p>
            {axis.highlights.length > 0 && <><p className={styles.evidenceHeading}>{edit.strongest}</p><ObservationGrid items={axis.highlights} /></>}
            <EvidenceDetails title={text.questions} items={axis.evidence} />
          </section>)}
        </div>
      </ReportSection>

      <ReportSection id="dubbelprofil" title={text.double} lead={text.doubleIntro}>
        <Plot figure={doubleProfile(report, format)} caption={comparisonText(indices, report.indexLevels, market, format)} />
        <div className={styles.columns}>
          {channels.map(({ group, name, value, note }) => <div key={group} className={styles.proseNote} data-group={group}>
            <span className={styles.eyebrow}>{name} · {format(value)} / 100</span><h3>{note.label}</h3><p>{note.text}</p>
            <ul className={styles.visuallyHidden}>{axes.filter(axis => axis.group === group).map(axis =>
              <li key={axis.id}>{axis.name} {format(axis.value)} / 100</li>)}</ul>
          </div>)}
        </div>
      </ReportSection>

      <ReportSection id="friktion" title={text.interactions} lead={edit.linkGuide}>
        {friction ? <>
          <Plot figure={interactionMap(report.frictions, friction.id)} hotspots={frictionSelections(report.frictions)} onSelect={setSelectedFriction} />
          <fieldset className={styles.pickLinks}>
            <legend className={styles.visuallyHidden}>{text.interactions}</legend>
            {report.frictions.map(item => <button type="button" aria-pressed={friction.id === item.id} key={item.id} onClick={() => setSelectedFriction(item.id)}>
              <strong>{item.sides.join(" / ")}</strong><span>{item.answer.answer}</span>
            </button>)}
          </fieldset>
          <div className={styles.selectedFriction} key={friction.id}>
            <h3>{friction.sides.join(" / ")}</h3>
            <EvidenceDetails title={text.questions} items={[friction.answer]} />
            <EvidenceDetails title={text.also} items={friction.related} />
          </div>
        </> : <p className={styles.empty}>{text.none}</p>}
      </ReportSection>

      <ReportSection id="sensorik" title={text.sensory} lead={edit.scaleGuide}>
        <Plot figure={frequencyFigure(report.sensory, edit.senses, "sensory")} />
        <ObservationGrid items={report.sensory} names={edit.senses} />
        <EvidenceDetails title={text.questions} items={report.sensory} />
      </ReportSection>

      <ReportSection id="maskering" title={text.masking} lead={text.maskingIntro}>
        <Plot figure={maskingFigure(report.masking, edit.masking)} caption={edit.scaleGuide} />
        <div className={styles.columns}>
          <div className={styles.proseNote}><h3>{report.maskingAnalysis.title}</h3><p>{report.maskingAnalysis.text}</p></div>
          <div className={styles.energy}><h3>{edit.energy}</h3><p>{report.energy.answer}</p>
            <EvidenceDetails title={text.questions} items={[report.energy]} /></div>
        </div>
        <ObservationGrid items={report.masking} names={edit.masking} />
        <EvidenceDetails title={text.questions} items={report.masking} />
      </ReportSection>

      <ReportSection id="vardag" title={text.life} lead={edit.impactGuide}>
        <Plot figure={impactSummary(report, format)} caption={`${edit.impactTotal} ${format(report.impact.combined)} / 100. ${report.impact.text}`} />
        <div className={styles.columns}>
          <div><h3>{edit.followup}</h3><ObservationGrid items={report.impactEvidence} /></div>
          <div><h3>{text.history}</h3><p>{report.development.text}</p><EvidenceDetails title={text.questions} items={report.followupEvidence} /></div>
        </div>
        <h3 className={styles.subhead}>{edit.impactDomains}</h3>
        <Plot figure={frequencyFigure(report.everydayEvidence, edit.impact, "impact")} caption={edit.scaleGuide} />
        <ObservationGrid items={report.everydayEvidence} names={edit.impact} />
        <EvidenceDetails title={text.questions} items={report.everydayEvidence} />
      </ReportSection>

      <ReportSection id="monster" title={text.findings} lead={`${text.findingsIntro} ${edit.ruleGuide}`}>
        {report.findings.length ? <div className={styles.findings}>
          {report.findings.map(finding => <section className={styles.finding} key={finding.id}>
            <div><h3>{finding.title}</h3><p>{finding.observation}</p>
              <EvidenceDetails title={text.questions} items={finding.evidence} /></div>
            <Plot figure={evidenceFigure(finding.evidence, edit.basis)} />
          </section>)}
        </div> : <p className={styles.empty}>{text.findingEmpty}</p>}
        {report.nuances.length > 0 && <div className={styles.proseNote}><h3>{text.nuances}</h3><ul>{report.nuances.map(item => <li key={item}>{item}</li>)}</ul></div>}
      </ReportSection>

      <ReportSection id="strategier" title={edit.plan} lead={text.strategiesIntro}>
        {report.strategies.length ? <ol className={styles.plan}>
          {report.strategies.map((strategy, index) => <li key={strategy.id} style={{ "--tone": [palette.lime, palette.lilac, palette.sky][index] } as CSSProperties}>
            <section><h3>{strategy.title}</h3>
              <Plot figure={strategyFigure(strategy.evidence, [edit.start, text.try, text.observe])} />
              <dl className={styles.actions}>
                <div><dt>{edit.start}</dt><dd>{strategy.evidence.map(item => item.label).join(" · ")}</dd></div>
                <div><dt>{text.try}</dt><dd>{strategy.action}</dd></div>
                <div><dt>{text.observe}</dt><dd>{strategy.check}</dd></div>
              </dl>
              <EvidenceDetails title={text.why} items={strategy.evidence} />
            </section>
          </li>)}
        </ol> : <p className={styles.empty}>{text.noStrategy}</p>}
      </ReportSection>
      <footer className={styles.method}><h2>{text.method}</h2><p>{text.limitation}</p></footer>
    </div>
  </article>;
}
