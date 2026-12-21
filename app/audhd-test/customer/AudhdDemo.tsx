"use client";

import Link from "next/link";
import { useState } from "react";
import FigureSvg from "../../_components/npf-report/FigureSvg";
import { reportNumber } from "../../_components/npf-report/format";
import { signatureFigure } from "../../_components/npf-report/signature";
import { marketText, type Market } from "../../_content/market";
import { evidenceFigure, interactionMap, neuroMap, strategyFigure } from "../report-v2/figures";
import { copy } from "../report-v2/copy";
import { editorial } from "../report-v2/editorial";
import type { AudhdPresentation, Evidence } from "../report-v2/presentation";
import ReportImage from "./ReportImage";
import { audhdCustomer, audhdExampleUrl } from "./config";
import styles from "./customer.module.css";

type Sample = AudhdPresentation & { example: NonNullable<AudhdPresentation["example"]> };

const steps = {
  sv: [
    ["Individuella svar", "Så fångar frågorna din vardag", "48 påståenden frågar hur ofta du känner igen konkreta erfarenheter. De är grupperade efter åtta områden och har fem svarsalternativ från Aldrig till Nästan alltid. Sex följdfrågor fångar sammanhang som olika miljöer och hur krävande vardagen känns."],
    ["Dimensionsanalys", "Så blir svaren jämförbara", "Varje svar i huvudtestet ger 0–4 poäng. Vi delar summan inom ett delområde med maxpoängen för frågorna där och räknar om till en skala från 0 till 100. ADHD-index viktar uppmärksamhet 60 % och impulsivitet 40 %. Autismindex viktar social kommunikation 40 %, rutiner 35 % och sensorik 25 %. Följdfrågorna ändrar inte huvudindexen."],
    ["Kombinationsanalys", "Så prövar vi vilka svar som hör ihop", "Rapporten kontrollerar i förväg definierade kombinationer av frågor. Varje svar i en kombination måste vara minst Ofta för att den ska visas. Interaktionskartan kopplar ihop behov som har frågats om tillsammans i en konkret krockfråga."],
    ["Personliga mönster", "Så väljs det som är relevant", "Rapporten väljer bland de kombinationer vars svar möter regeln. Den visar vilka svar som bär upp en insikt och tar upp frågor där svaren nyanserar varandra. Mönstren beskriver hur dina svar sammanfaller i självskattningen."],
    ["Individuell rapport", "Så formas visualiseringarna", "Neurokartan ritar de åtta delområdena. Dubbelprofilen visar de två viktade indexen. I sensorik och maskering visas svarsfrekvenser för varje fråga. Signaturen lånar sina former från delresultaten och är en illustration."],
    ["Vardagsstrategier", "Så blir en insikt något du kan prova", "Rapporten föreslår upp till tre strategier från kombinationerna som uppfylls. När underlaget räcker för en strategi kring en enskild fråga kan den visas i stället. Varje strategi innehåller ett steg att prova och något konkret att följa upp."],
  ],
  no: [
    ["Individuelle svar", "Slik fanger spørsmålene opp hverdagen din", "48 utsagn spør hvor ofte du kjenner deg igjen i konkrete erfaringer. De er delt inn i åtte områder og har fem svaralternativer fra Aldri til Nesten alltid. Seks oppfølgingsspørsmål gir mer informasjon om blant annet ulike miljøer og hvor krevende hverdagen oppleves."],
    ["Dimensjonsanalyse", "Slik blir svarene sammenlignbare", "Hvert svar i hovedtesten gir 0–4 poeng. Vi deler summen på hvert område med høyest mulige poengsum og regner om til en skala fra 0 til 100. ADHD-indeksen vekter oppmerksomhet 60 % og impulsivitet 40 %. Autismeindeksen vekter sosial kommunikasjon 40 %, rutiner 35 % og sansefølsomhet 25 %. Oppfølgingsspørsmålene endrer ikke hovedindeksene."],
    ["Kombinasjonsanalyse", "Slik undersøker vi hvilke svar som hører sammen", "Rapporten sjekker kombinasjoner av spørsmål etter faste regler. Alle svarene i en kombinasjon må være minst Ofte for at den skal vises. Interaksjonskartet kobler sammen behov det er spurt om i samme spørsmål om en konkret kollisjon."],
    ["Personlige mønstre", "Slik velges det som er relevant for deg", "Rapporten velger blant kombinasjonene der svarene oppfyller regelen. Den viser hvilke svar som ligger bak en innsikt, og hvilke svar som gir et mer sammensatt bilde. Mønstrene beskriver hvordan svarene opptrer sammen i egenvurderingen."],
    ["Individuell rapport", "Slik lages visualiseringene", "Nevrokartet viser de åtte delområdene. Dobbelprofilen viser de to vektede indeksene. Sanse- og maskeringsprofilen viser hvor ofte du svarte for hvert spørsmål. Signaturen henter formen fra delresultatene og er en illustrasjon."],
    ["Hverdagsstrategier", "Slik blir en innsikt til noe du kan prøve", "Rapporten foreslår inntil tre strategier fra kombinasjonene som oppfyller svarregelen. Hvis det finnes grunnlag for en strategi knyttet til ett spørsmål, kan den vises i stedet. Hver strategi gir deg et grep å prøve og noe konkret å følge med på."],
  ],
} as const;

function EvidenceList({ items }: { items: readonly Evidence[] }) {
  return <dl>{items.map(item => <div key={item.id}><dt>{item.question}</dt><dd><span>{item.id} ·</span>{item.answer}</dd></div>)}</dl>;
}

export default function AudhdDemo({ market, profiles }: { market: Market; profiles: Sample[] }) {
  const [stage, setStage] = useState(0);
  const [profileSlug, setProfileSlug] = useState(profiles[2].example.slug);
  const report = profiles.find(profile => profile.example.slug === profileSlug) ?? profiles[2];
  const routes = audhdCustomer(market);
  const t = (sv: string, nb: string) => marketText(market, sv, nb);
  const current = steps[market][stage];
  const format = (number: number) => reportNumber(number, report.locale);
  const finding = report.findings[0];
  const strategy = report.strategies[0];
  const figure = [
    null, neuroMap(report.axes, format), interactionMap(report.frictions),
    finding ? evidenceFigure(finding.evidence, editorial[market].basis) : null,
    signatureFigure(report.axes.map(axis => axis.value)),
    strategy ? strategyFigure(strategy.evidence, [editorial[market].start, copy[market].try, copy[market].observe]) : null,
  ][stage];

  return <>
    <header className={styles.demoHeader}>
      <nav><Link href={routes.landing}>← {t("Till AuDHD-testet", "Til AuDHD-testen")}</Link></nav>
      <p className={styles.eyebrow}>{t("Från svar till strategi", "Fra svar til strategi")}</p>
      <h1>{t("Inte övertygad?", "Ikke overbevist?")}</h1>
      <p>{t("Följ ett fiktivt test genom hela analysen. Byt profil för att se hur olika svar ger olika kartor, mönster och förslag.", "Følg en fiktiv test gjennom hele analysen. Bytt profil og se hvordan ulike svar gir forskjellige kart, mønstre og forslag.")}</p>
    </header>
    <section className={styles.method} aria-labelledby="method-title">
      <div className={styles.methodTop}>
        <h2 id="method-title">{t("Inuti rapportmotorn", "Slik virker rapportmotoren")}</h2>
        <label>{t("Fiktiv exempelprofil", "Fiktiv eksempelprofil")}<select value={profileSlug} onChange={event => setProfileSlug(event.target.value)}>{profiles.map(({example}) => <option key={example.slug} value={example.slug}>{example.name}</option>)}</select></label>
      </div>
      <ol className={styles.stages} aria-label={t("Analysens steg", "Trinnene i analysen")}>
        {steps[market].map(([label], index) => <li key={label}><button type="button" aria-controls="method-stage" aria-pressed={stage === index} onClick={() => setStage(index)}><span aria-hidden="true">{String(index + 1).padStart(2, "0")} {index < 5 ? "→" : ""}</span>{label}</button></li>)}
      </ol>
      <div id="method-stage" className={styles.stageBody}>
        <article className={styles.stageCopy}>
          <h3>{current[1]}</h3><p>{current[2]}</p>
          {stage === 2 && <p className={styles.stageNote}>{report.frictions.length ? t("I figuren återges de krockar som profilen rapporterade.", "Figuren viser behovene som kolliderte i denne profilen.") : t("Den här profilen rapporterade inga krockar.", "Denne profilen rapporterte ingen kollisjoner.")}</p>}
          {stage === 3 && <p className={styles.stageNote}>{finding ? finding.observation : t("Ingen av de fasta kombinationerna nådde svarsnivån i den här profilen.", "Ingen av de faste kombinasjonene nådde svarnivået i denne profilen.")}</p>}
          {stage === 5 && strategy && <p className={styles.stageNote}><strong>{strategy.title}</strong><br />{strategy.action}<br />{strategy.check}</p>}
        </article>
        <div className={styles.stageArt} aria-label={report.example.name}>
          {stage === 0 && <EvidenceList items={[report.axes[0].evidence[0], report.axes[3].evidence[0], report.followupEvidence[2]]} />}
          {figure && <FigureSvg figure={figure} />}
          {stage === 1 && <dl className="sr-only">{report.axes.map(axis => <div key={axis.id}><dt>{axis.name}</dt><dd>{format(axis.value)} / 100</dd></div>)}</dl>}
          {stage === 2 && !!report.frictions.length && <div className="sr-only"><EvidenceList items={report.frictions.map(item => item.answer)} /></div>}
          {stage === 3 && finding && <div className="sr-only"><EvidenceList items={finding.evidence} /></div>}
          {stage === 3 && !finding && <EvidenceList items={[report.axes[0].evidence[0], report.axes[3].evidence[0]]} />}
        </div>
      </div>
      <p className={styles.stageNote}>{t("En egen regelbaserad modell för självskattning. Rapporten ger underlag för reflektion och kan inte användas för diagnos.", "En egen regelbasert modell for egenvurdering. Rapporten gir grunnlag for refleksjon og kan ikke brukes til å stille en diagnose.")} {market === "sv" && <Link href="/audhd-metodik" className="underline underline-offset-4">Metodik och källor</Link>}</p>
    </section>
    <section aria-labelledby="example-title">
      <h2 id="example-title">{t("Tre profiler, tre kompletta rapporter", "Tre profiler, tre komplette rapporter")}</h2>
      <div className={styles.exampleGrid}>{profiles.map(({example}) => <Link key={example.slug} href={audhdExampleUrl(market, example.slug)} className={styles.exampleTile}>
        <span><ReportImage market={market} name={example.slug} /></span>
        <strong>{example.name}</strong><small>{t("Öppna digital rapport och PDF", "Åpne digital rapport og PDF")} <span aria-hidden="true">↗</span></small>
      </Link>)}</div>
    </section>
    <div className={styles.actions}><Link href={routes.test} className={styles.primary}>{t("Starta gratis test", "Start gratis test")} <span aria-hidden="true">↗</span></Link></div>
  </>;
}
