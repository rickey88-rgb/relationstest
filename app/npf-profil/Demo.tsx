"use client";

import Link from "next/link";
import { useState } from "react";
import FigureSvg from "../_components/npf-report/FigureSvg";
import styles from "../audhd-test/customer/customer.module.css";
import { previewUrl, products, type Product } from "./config";
import { NpfFigureImage } from "./customer";
import { formatNpf, sampleFigure } from "./figures";
import { NpfEvidenceDetails } from "./NpfReport";
import type { npfExamples } from "./presentation";

const steps = [
  ["Individuella svar", "Dina erfarenheter i vardagen", "Trettio frågor beskriver situationer som du kan känna igen i olika grad. Du väljer en av fem frekvenser, från Aldrig till Mycket ofta."],
  ["Dimensionsanalys", "Så räknas de sex områdena", "Varje svar ger 0–4 poäng. Fem frågor summeras och multipliceras med fem för en skala från 0 till 100. Mönsterindexet är medelvärdet av de fem första områdena. Frågorna om vardag och historik ligger för sig."],
  ["Kombinationsanalys", "Frågor med en gemensam erfarenhet", "Rapportmotorn bedömer på förhand definierade grupper av frågor. Varje ingående svar måste vara Ofta eller Mycket ofta för att kombinationen ska visas. Linjerna kopplar samman just de svaren."],
  ["Personlig insikt", "När svaren läses tillsammans", "Rapporten väljer relevanta kombinationer, jämför de faktiska delområdena och förklarar hur uppgifterna om vardagen nyanserar helheten."],
  ["Individuell rapport", "Så blir mönstret synligt", "Neurokartan ritar de sex delresultaten. Funktionsprofilerna visar varje relevant svar. Signaturen är en grafisk form som byggs från delresultaten."],
  ["Vardagsstrategier", "Ett steg att pröva", "Rapporten använder upp till tre kombinationer för att föreslå strategier. Varje förslag kopplar ett svarsmönster till ett grepp att prova och något att observera."],
] as const;

export default function NpfDemo({ product, samples }: { product: Product; samples: ReturnType<typeof npfExamples> }) {
  const [active, setActive] = useState(0);
  const [slug, setSlug] = useState<string>(samples[0].slug);
  const { report } = samples.find(item => item.slug === slug) ?? samples[0];
  const figure = sampleFigure(report, ["", "karta", "kombinationer", "dimensioner", "signatur", "strategier"][active]);
  const detail = [
    null, `Mönsterindex ${formatNpf(report.index)} av 100. ${report.level}`,
    report.findings[0]?.insight, report.standout,
    "Illustrationen följer de sex delresultaten.", report.strategies[0]?.action,
  ][active];
  return <>
    <header className={styles.demoHeader}>
      <nav><Link href={products[product].path}>← Till {products[product].title}</Link></nav>
      <p className={styles.eyebrow}>{products[product].brand} · Från svar till strategi</p><h1>Inte övertygad?</h1>
      <p>Byt fiktiv profil och följ hur samma analysregler ger olika insikter, kartor och vardagsstrategier.</p>
    </header>
    <section className={styles.method} aria-labelledby="method-title">
      <div className={styles.methodTop}><h2 id="method-title">Inuti rapportmotorn</h2>
        <label>Fiktiv exempelprofil<select value={slug} onChange={event => setSlug(event.target.value)}>{samples.map(item => <option value={item.slug} key={item.slug}>{item.name}</option>)}</select></label></div>
      <ol className={styles.stages} aria-label="Analysens steg">{steps.map(([title], index) => <li key={title}><button type="button" aria-controls="method-stage" aria-pressed={index === active} onClick={() => setActive(index)}><span aria-hidden="true">0{index + 1} {index < 5 ? "→" : ""}</span>{title}</button></li>)}</ol>
      <div className={styles.stageBody} id="method-stage"><div className={styles.stageCopy}>
        <h3>{steps[active][1]}</h3><p>{steps[active][2]}</p>{detail && <p className={styles.stageNote}>{detail}</p>}
        {active === 2 && report.findings[0] && <NpfEvidenceDetails items={report.findings[0].evidence} />}
        {active === 5 && report.strategies[0] && <p className={styles.stageNote}>{report.strategies[0].observe}</p>}
      </div><div className={styles.stageArt}>
        {figure ? <FigureSvg figure={figure} /> : <dl>{[report.items[0], report.items[12], report.items[25]].map(item => <div key={item.id}><dt>{item.question}</dt><dd>{item.answer}</dd></div>)}</dl>}
        {active === 1 && <dl className="sr-only">{report.axes.map(axis => <div key={axis.id}><dt>{axis.name}</dt><dd>{formatNpf(axis.value)} av 100</dd></div>)}</dl>}
      </div></div>
      <p className={styles.stageNote}>En regelbaserad modell för självskattning och reflektion. <Link className="underline" href="/metodik">Läs om metodprinciperna</Link>.</p>
    </section>
    <section aria-labelledby="example-title"><h2 id="example-title">Tre kompletta exempelrapporter</h2>
      <div className={styles.exampleGrid}>{samples.map(item => <Link className={styles.exampleTile} href={previewUrl(product, item.slug)} key={item.slug}>
        <span><NpfFigureImage name="karta" product={product} profile={item.slug} /></span><strong>{item.name}</strong><small>{item.summary}<br />Öppna digital rapport och PDF ↗</small>
      </Link>)}</div>
    </section>
    <div className={styles.actions}><Link href={products[product].path + "/test"} className={styles.primary}>Starta gratis test ↗</Link></div>
  </>;
}
