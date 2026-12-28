import Link from "next/link";
import type { ReactNode } from "react";
import { norwegian } from "../../_content/market";
import { calculateReport, dimensions, formatPercent, localizedDimensionNames, questions } from "../../audhd-test/test/model";
import styles from "./AudhdPremium.module.css";

// Fixed, fictitious answers rendered through the same Norwegian report model as the test.
const responses = {
  A: [4, 3, 4, 4, 3, 4, 4, 4],
  B: [3, 2, 3, 2, 3, 2],
  C: [2, 3, 2, 3, 2, 3, 2],
  D: [4, 4, 3, 4, 4, 4, 4],
  E: [4, 3, 4, 4, 4],
  F: [3, 3, 4, 3, 4],
  G: [4, 3, 3, 4, 3],
  H: [2, 2, 3, 2, 3],
} as const;

const example = calculateReport(
  questions.map(({ dimension, id }) => responses[dimension][Number(id.slice(1)) - 1]),
  [4, 2, 3, 2, 4, 1],
  "no",
);
const areaNames = localizedDimensionNames("no");

const resultBenefits = [
  ["Få oversikt over egne svar", "Få to separate indekser og et kart over åtte områder, fra oppmerksomhet og sanseinntrykk til maskering og påvirkning på hverdagen."],
  ["Sett ord på det som trekker i hver sin retning", "Se hvor ofte du kjenner igjen motstridende behov, og hva du svarte om det å tilpasse deg."],
  ["Forstå hva som nyanserer bildet", "Les hvordan svar om krav, relasjoner og energibruk setter hverdagspåvirkningen i sammenheng."],
] as const;

const faqs = [
  ["Hva er gratis?", "Alle spørsmålene og en personlig forhåndsvisning er gratis. Den fullstendige rapporten med begge hovedindeksene og alle åtte delområder koster 79 NOK (engangskjøp)."],
  ["Er resultatet nyttig hvis det bare er ett område jeg kjenner meg igjen i?", "Ja. De to indeksene beregnes hver for seg. Du kan sammenligne delområdene selv om du bare kjenner deg igjen i ett av dem."],
  ["Kan testen fortelle om jeg har ADHD eller autisme?", <>Testen beskriver mønstre i dine egne svar. En diagnose krever en faglig utredning. Rapporten kan hjelpe deg å finne konkrete erfaringer du vil fortelle fastlegen om. <Link className={styles.textLink} href="/no/audhd-utredning">Les om utredning i Norge</Link>.</>],
  ["Hvor får jeg rapporten etter betaling?", <>Rapporten åpnes i nettleseren når betalingen er bekreftet. Du kan lagre den som PDF. Du får også en lenke på e-post som kan brukes én gang i løpet av 72 timer. <Link className={styles.textLink} href="/no/kjopsvilkar">Se kjøpsvilkårene</Link>.</>],
  ["Hva skjer med svarene mine?", <>Nettleseren lagrer svarene lokalt mens du tar testen. Ved kjøp ber vi om uttrykkelig samtykke til å behandle svarene slik at vi kan levere rapporten. <Link className={styles.textLink} href="/no/personvern">Les personvernerklæringen</Link>.</>],
  ["Hva om jeg angrer eller trenger hjelp?", <>Du kan angre kjøpet innen 14 dager, også etter at du har åpnet rapporten. Send en e-post til <a className={styles.textLink} href="mailto:support@relationsvarning.se">kundestøtte</a> hvis du vil angre eller trenger hjelp med tilgangen. <Link className={styles.textLink} href="/no/kjopsvilkar">Se kjøpsvilkårene</Link>.</>],
] as const;

function StartTest() {
  return <Link href={norwegian.questionnaire} className={styles.cta}>
    Start testen <span aria-hidden="true">→</span>
  </Link>;
}

export default function AudhdPremium({ children }: { children: ReactNode }) {
  return <main className={styles.page} lang="nb-NO">
    <section className={styles.hero} aria-labelledby="audhd-title">
      <div className={`${styles.container} ${styles.heroInner}`}>
        <div className={styles.heroCopy}>
          <h1 id="audhd-title" className={styles.eyebrow}>ADHD og autisme samtidig</h1>
          <p className={styles.heroTitle}>Trenger du en plan, <em>men føler deg låst av den?</em></p>
          <p className={styles.heroIntro}>Du vil ha variasjon, men blir satt ut når andre endrer planen. Du kan fungere fint utad og være helt utslitt etterpå. AuDHD-selvtesten for voksne hjelper deg å se hvordan slike erfaringer henger sammen i din hverdag.</p>
          <div className={styles.actions}>
            <StartTest />
            <a className={styles.textLink} href="#rapporteksempel">Se et eksempel på fullstendig rapport <span aria-hidden="true">↓</span></a>
          </div>
          <p className={styles.heroFinePrint}>På bokmål · Uten registrering<br />Selvtesten og en personlig forhåndsvisning er gratis. Fullstendig rapport koster 79 NOK (engangskjøp).</p>
        </div>
        <figure className={styles.heroPreview}>
          <figcaption className={styles.sheetHeader}>
            <span className={styles.eyebrow}>Utdrag fra fullstendig rapport</span>
            <span className={styles.sampleLabel}>Fiktive svar</span>
          </figcaption>
          <dl className={styles.indices}>
            <div>
              <dt>ADHD-relatert indeks</dt>
              <dd>{formatPercent(example.indices.adhdIndex, "no")} <span>/ 100</span></dd>
            </div>
            <div>
              <dt>Autismerelatert indeks</dt>
              <dd>{formatPercent(example.indices.autismIndex, "no")} <span>/ 100</span></dd>
            </div>
          </dl>
          <div className={styles.sheetNote}>
            <p><strong>Påvirkning på hverdagen</strong></p>
            <p>{example.impact.text}</p>
          </div>
          <p className={styles.sheetFinePrint}>Skårene beskriver mønstre i svarene.</p>
        </figure>
      </div>
    </section>

    <section className={`${styles.container} ${styles.section}`} aria-labelledby="difference-title">
      <div className={styles.splitHeading}>
        <h2 id="difference-title">Når ADHD- og autismetrekk preger samme hverdag</h2>
        <p>AuDHD er en uformell betegnelse på samtidig ADHD og autisme. Det samme møtet kan gi deg for lite bevegelse og for mange sanseinntrykk på én gang. Selvtesten lar deg utforske begge opplevelsene i sammenheng.</p>
      </div>
      <dl className={styles.compare}>
        <div>
          <dt>Separate ADHD- og autismetester</dt>
          <dd>Hver test gir et bilde av trekkene på sitt område, for eksempel oppmerksomhet i den ene og behov for forutsigbarhet i den andre.</dd>
        </div>
        <div>
          <dt>Den kombinerte AuDHD-selvtesten</dt>
          <dd>Du får begge mønstrene i samme profil, med egne spørsmål om behov som kan kollidere, maskering og hva det koster deg å få hverdagen til å fungere.</dd>
        </div>
      </dl>
    </section>

    <section id="rapport" className={styles.report} aria-labelledby="report-title">
      <div className={`${styles.container} ${styles.section} ${styles.reportGrid}`}>
        <div className={styles.reportCopy}>
          <p className={styles.eyebrow}>Din fullstendige nevroprofil</p>
          <h2 id="report-title">Se hvordan svarene dine fordeler seg.</h2>
          <p>Den fullstendige rapporten viser to hovedindekser og åtte delområder. Du får også en forklaring på hvordan du kan lese skårene.</p>
          <ul className={styles.benefits}>{resultBenefits.map(([title, copy]) => <li key={title}>
            <h3>{title}</h3>
            <p>{copy}</p>
          </li>)}</ul>
        </div>

        <figure id="rapporteksempel" className={styles.reportPreview}>
          <figcaption className={styles.eyebrow}>Fullstendig rapport · Fiktive svar</figcaption>
          <div className={styles.mapSheet}>
            <p className={styles.profileTitle}>AuDHD-kart</p>
            <dl className={styles.areaList}>{dimensions.map(key => <div key={key}>
              <dt>{areaNames[key]}</dt>
              <dd>{formatPercent(example.scores[key], "no")}<span> / 100</span></dd>
              <dd className={styles.track} aria-hidden="true"><span style={{ width: `${example.scores[key]}%` }} /></dd>
            </div>)}</dl>
          </div>
          <div className={styles.insightSheet}>
            <p className={styles.sheetLabel}>Slik leser du skårene</p>
            <p>De viser hvor ofte du kjenner igjen det spørsmålene beskriver.</p>
          </div>
        </figure>
      </div>
    </section>

    <section className={`${styles.container} ${styles.section}`} aria-labelledby="offer-title">
      <div className={styles.splitHeading}>
        <h2 id="offer-title">Start testen</h2>
        <p>Begynn med 48 hovedspørsmål og 6 korte oppfølgingsspørsmål. Du får en gratis personlig forhåndsvisning så snart du har svart på alle spørsmålene.</p>
      </div>
      <div className={styles.offerGrid}>
        <div>
          <h3>Hele selvtesten</h3>
          <p>Svar på spørsmål om fokus, sanseinntrykk, forutsigbarhet og situasjoner i hverdagen.</p>
        </div>
        <div>
          <h3>Personlig forhåndsvisning</h3>
          <p>Se en personlig observasjon basert på to av svarene dine. Alle delområder og hovedindekser inngår i rapporten til 79 NOK.</p>
        </div>
      </div>
      <div className={styles.actions}>
        <StartTest />
        <a className={styles.textLink} href="#hvorfor-relationsvarning">Ikke overbevist? <span aria-hidden="true">↓</span></a>
      </div>
    </section>

    <section id="hvorfor-relationsvarning" className={styles.promise} aria-labelledby="promise-title">
      <div className={`${styles.container} ${styles.section} ${styles.splitHeading}`}>
        <div>
          <p className={styles.eyebrow}>Ikke overbevist?</p>
          <h2 id="promise-title">En egenvurdering for voksne</h2>
        </div>
        <div className={styles.promiseCopy}>
          <p>Resultatet er basert på dine egne svar og laget for refleksjon. En diagnose krever faglig utredning.</p>
          <p>Vi holder til i Sverige. <a className={styles.textLink} href="mailto:support@relationsvarning.se">Kundestøtte</a> hjelper deg med rapporten og tilgangen din.</p>
          <a className={styles.textLink} href="#metodikk">Se hvordan vi kvalitetssikrer testen <span aria-hidden="true">↓</span></a>
        </div>
      </div>
    </section>

    <section id="metodikk" className={`${styles.container} ${styles.section} ${styles.splitHeading}`} aria-labelledby="method-title">
      <div>
        <p className={styles.eyebrow}>Metodikk og kvalitet</p>
        <h2 id="method-title">Slik blir svarene dine til en rapport.</h2>
      </div>
      <div className={styles.methodCopy}>
        <p>De 48 hovedspørsmålene dekker åtte områder og gir to separate hovedindekser. Maskering, motstridende behov og påvirkning på hverdagen vises som egne områder. De seks oppfølgingsspørsmålene gir kontekst om blant annet barndom, ulike situasjoner og energibruk. Hovedindeksene beregnes fra hovedspørsmålene. Rapporten settes automatisk sammen fra svarene dine.</p>
        <h3>Intern gjennomgang inspirert av COSMIN</h3>
        <p>26. november 2026 gikk vi gjennom den svenske spørsmålsversjonen med kriterier fra COSMIN for relevans, dekning og forståelighet. Automatiserte tester for svensk og norsk kontrollerer blant annet at usikre svar om barndom og ulike miljøer behandles som usikre, og at svar om hverdagspåvirkning tolkes i sin sammenheng.</p>
        <p>Gjennomgangen omfatter intern innholdsvurdering og teknisk kvalitetssikring. Selvtesten er laget for refleksjon. Den har ingen klinisk validerte grenseverdier og kan ikke fastslå en diagnose.</p>
        <a className={styles.textLink} href="https://www.cosmin.nl/wp-content/uploads/COSMIN-manual-V2_final.pdf">COSMINs metodehåndbok <span aria-hidden="true">↗</span></a>
      </div>
    </section>

    <section className={styles.faq} aria-labelledby="faq-title">
      <div className={`${styles.container} ${styles.section} ${styles.splitHeading}`}>
        <h2 id="faq-title">Spørsmål før du starter?</h2>
        <div className={styles.faqItems}>{faqs.map(([question, answer]) => <details key={question}>
          <summary>{question}<span aria-hidden="true" /></summary>
          <p>{answer}</p>
        </details>)}</div>
      </div>
    </section>

    <section className={`${styles.container} ${styles.section} ${styles.close}`} aria-labelledby="start-title">
      <h2 id="start-title">Kjenner du deg igjen? Utforsk mønsteret ditt.</h2>
      <p>Selvtesten og en personlig forhåndsvisning er gratis. Fullstendig rapport koster 79 NOK (engangskjøp).</p>
      <StartTest />
    </section>

    <div className={styles.guide}>{children}</div>
  </main>;
}
