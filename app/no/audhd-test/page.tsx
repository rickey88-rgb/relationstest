import Image from "next/image";
import Link from "next/link";
import { norwegian } from "../../_content/market";
import { norwegianGuides } from "../../_content/norwegianGuides";
import { NORWEGIAN_BOOK as book } from "../../_lib/norwegianBook";
import { norwegianMetadata, site, StructuredData } from "../_components/norwegianSeo";
import styles from "./page.module.css";

const title = "AuDHD-test for voksne på norsk";
const description = "Utforsk trekk knyttet til ADHD og autisme i en norsk selvtest med 48 spørsmål og 6 oppfølgingsspørsmål. Få en gratis oppsummering av svarene.";
export const metadata = norwegianMetadata(norwegian.test, title, description);

const overview = [
  ["Spørsmål", "48 hovedspørsmål og 6 oppfølgingsspørsmål"],
  ["Resultat", "To indekser og åtte delområder"],
  ["Pris", "Hele selvtesten og grunnresultatet er gratis"],
] as const;

const resultContents = [
  ["ADHD-relaterte trekk", "Se hvordan svarene dine om fokus, igangsetting, impulser og uro henger sammen."],
  ["Autismerelaterte trekk", "Få en egen oversikt over svarene om sosial kommunikasjon, sanseinntrykk og behov for rutiner."],
  ["Maskering, motstridende behov og hverdag", "Se disse områdene separat fra hovedindeksene, med en oppsummering av svarene om påvirkning på hverdagen."],
] as const;

const steps = [
  ["48 hovedspørsmål om hverdagen", "Spørsmålene handler om blant annet fokus, struktur, sanseinntrykk, sosialt samspill og behov for forutsigbarhet."],
  ["6 oppfølgingsspørsmål", "Svar om barndom, ulike miljøer og belastning i hverdagen setter det du har fortalt i sammenheng."],
  ["Ditt personlige resultat", "Se skårene dine og en forklaring på hva de betyr i denne egenvurderingen."],
] as const;

const audience = [
  "Du kjenner deg igjen i trekk knyttet til både ADHD og autisme.",
  "Du vil forstå hvorfor noen situasjoner fungerer godt, mens andre krever mye energi.",
  "Du vil sette ord på egne mønstre og på hva som gjør hverdagen lettere.",
  "Du vil sortere erfaringene dine før en eventuell samtale med fastlegen.",
] as const;

export default function Page() {
  return <main className={styles.page} lang="nb-NO">
    <StructuredData data={{ "@context": "https://schema.org", "@type": "WebPage", name: title, description, url: site + norwegian.test, inLanguage: "nb-NO" }} />

    <section className={styles.hero} aria-labelledby="test-title">
      <div className={`${styles.container} ${styles.heroInner}`}>
        <div className={styles.heroCopy}>
          <h1 id="test-title">AuDHD-test for voksne</h1>
          <p className={styles.intro}>Hvordan henger fokus, sanseinntrykk og behovet for forutsigbarhet sammen i din hverdag? Denne egenvurderingen hjelper deg å sortere erfaringer som kan være knyttet til både ADHD og autisme.</p>
          <div className={styles.actions}>
            <Link href={norwegian.questionnaire} className={styles.primary}>Start gratis selvtest <span aria-hidden="true">→</span></Link>
            <a href="#rapport" className={styles.textLink}>Se hva resultatet inneholder</a>
          </div>
          <p className={styles.trust}>På bokmål · Uten registrering</p>
        </div>
        <div className={styles.overview}>
          <h2>Kort om selvtesten</h2>
          <dl>{overview.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        </div>
      </div>
    </section>

    <section id="rapport" className={`${styles.container} ${styles.section}`} aria-labelledby="report-title">
      <div className={styles.reportIntro}>
        <div className={styles.sectionIntro}>
          <h2 id="report-title">Dette får du i gratisresultatet</h2>
          <p>Se hva som kommer fram i dine egne svar. Stolper og poeng gjør det lettere å sammenligne områder.</p>
        </div>
      </div>
      <ul className={styles.reportGrid}>{resultContents.map(([heading, copy]) => <li key={heading} className={styles.reportCard}>
        <h3>{heading}</h3><p>{copy}</p>
      </li>)}</ul>
    </section>

    <section className={styles.process} aria-labelledby="process-title">
      <div className={`${styles.container} ${styles.section} ${styles.processInner}`}>
        <div className={styles.sectionIntro}>
          <h2 id="process-title">Slik er testen bygget opp</h2>
          <p>Ta utgangspunkt i det du vanligvis opplever, heller enn én spesielt god eller krevende dag. Svarene dine danner grunnlaget for oppsummeringen.</p>
        </div>
        <ol className={styles.steps}>{steps.map(([heading, copy]) => <li key={heading}>
          <h3>{heading}</h3><p>{copy}</p>
        </li>)}</ol>
      </div>
    </section>

    <div className={`${styles.container} ${styles.section} ${styles.audienceGrid}`}>
      <section aria-labelledby="audience-title" className={styles.audience}>
        <h2 id="audience-title">Hvem passer testen for?</h2>
        <ul>{audience.map(item => <li key={item}>{item}</li>)}</ul>
        <Link href={norwegian.questionnaire} className={styles.primary}>Start gratis selvtest <span aria-hidden="true">→</span></Link>
      </section>
      <section aria-labelledby="important-title" className={styles.important}>
        <h2 id="important-title">Viktig å vite</h2>
        <p><strong>Selvtesten kan ikke gi en diagnose.</strong> Resultatet bygger på dine egne svar og er laget for refleksjon.</p>
        <p>Hvis vanskene påvirker hverdagen din, kan du ta opp konkrete eksempler med fastlegen.</p>
        <Link href="/no/audhd-utredning" className={styles.textLink}>Slik kan fastlegen hjelpe deg videre <span aria-hidden="true">→</span></Link>
      </section>
    </div>

    <section className={`${styles.container} ${styles.section} ${styles.guides}`} aria-labelledby="guides-title">
      <div className={styles.sectionIntro}>
        <h2 id="guides-title">Guider om AuDHD</h2>
        <p>Les om hvordan ADHD og autisme kan prege samme hverdag, fra maskering og energibruk til hva du kan ta opp med fastlegen.</p>
      </div>
      <ul className={styles.guideGrid}>{Object.entries(norwegianGuides).map(([slug, guide]) => <li key={slug}>
        <Link className={styles.guideCard} href={`/no/${slug}`}>
          <div><h3>{guide.h1}</h3><p>{guide.description}</p></div>
          <span className={styles.guideArrow} aria-hidden="true">→</span>
        </Link>
      </li>)}</ul>
    </section>

    <div className={`${styles.container} ${styles.bookArea}`}>
      <section className={styles.book} aria-labelledby="book-title">
        <div className={styles.bookCover}>
          <Image src={book.cover} width={book.width} height={book.height} sizes="(max-width: 599px) 170px, 210px" alt={`Omslaget til ${book.title}`} />
        </div>
        <div className={styles.bookCopy}>
          <p className={styles.bookByline}>E-bok på bokmål · {book.author}</p>
          <h2 id="book-title">{book.title}</h2>
          <p>Hva gjør du når du trenger en tydelig plan, men blir rastløs når alt er forutsigbart? Boka tar utgangspunkt i slike situasjoner og gir deg øvelser for å finne rutiner, håndtere sanseinntrykk og gi deg selv tid til å hente deg inn.</p>
          <div className={styles.actions}>
            <Link href={book.path} className={styles.primary}>Se boka <span aria-hidden="true">→</span></Link>
            <Link href={book.excerpt} className={styles.outline}>Åpne leseprøven (PDF)</Link>
          </div>
        </div>
      </section>
    </div>
  </main>;
}
