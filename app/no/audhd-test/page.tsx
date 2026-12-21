import Image from "next/image";
import AudhdProduct from "../../audhd-test/customer/AudhdLanding";
import Link from "next/link";
import NpfStartArrow from "../../_components/NpfStartArrow";
import { norwegian } from "../../_content/market";
import { norwegianGuides } from "../../_content/norwegianGuides";
import { NORWEGIAN_BOOK as book } from "../../_lib/norwegianBook";
import { norwegianMetadata, site, StructuredData } from "../_components/norwegianSeo";
import styles from "./page.module.css";

const title = "AuDHD-test for voksne på norsk";
const description = "Utforsk trekk knyttet til ADHD og autisme i en norsk selvtest med 48 spørsmål og 6 oppfølgingsspørsmål. Få en gratis oppsummering av svarene.";
export const metadata = norwegianMetadata(norwegian.test, title, description);

const audience = [
  "Du kjenner deg igjen i trekk knyttet til både ADHD og autisme.",
  "Du vil forstå hvorfor noen situasjoner fungerer godt, mens andre krever mye energi.",
  "Du vil sette ord på egne mønstre og på hva som gjør hverdagen lettere.",
  "Du vil sortere erfaringene dine før en eventuell samtale med fastlegen.",
] as const;

export default function Page() {
  return <main className={styles.page} lang="nb-NO">
    <StructuredData data={{ "@context": "https://schema.org", "@type": "WebPage", name: title, description, url: site + norwegian.test, inLanguage: "nb-NO" }} />

    <div className={styles.container}><AudhdProduct market="no" /></div>

    <div className={`${styles.container} ${styles.section} ${styles.audienceGrid}`}>
      <section aria-labelledby="audience-title" className={styles.audience}>
        <h2 id="audience-title">Hvem passer testen for?</h2>
        <ul>{audience.map(item => <li key={item}>{item}</li>)}</ul>
        <Link href={norwegian.questionnaire} className={styles.primary}>Start gratis selvtest <NpfStartArrow /></Link>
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
