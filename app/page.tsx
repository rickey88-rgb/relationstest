import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import NewsletterSignup from "./_components/NewsletterSignup";
import styles from "./home.module.css";
import adhdGuides from "../content/adhd-guides.json";
import autismGuides from "../content/autism-guides.json";
import HomeGuideDirectory, { type HomeGuide } from "./_components/HomeGuideDirectory";
import HomeScrollLink from "./_components/HomeScrollLink";
import AudhdBookCard from "./_components/AudhdBookCard";
import { HomeTools } from "./verktyg/_components/ToolCards";
import { OVERTHINKING_BOOK as overthinkingBook } from "./_lib/overthinkingBook";
import { bookCheckoutEnabled, liteAutismEdition } from "./_lib/overthinkingBook.server";
import { LITE_AUTISM_BOOK } from "./_lib/liteAutismBook";
import WeeklyBook from "./_components/WeeklyBook";
import { weeklyBook } from "./_lib/weeklyBook.server";

const pageUrl = "https://www.relationsvarning.se/";
const title = "Relationsvarning – ADHD, autism, AuDHD och relationer";
const description = "Anonyma självtester, guider och digitala böcker om ADHD, autism, AuDHD, relationer och psykisk hälsa. Utforska dina resultat utan registrering.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: pageUrl,
  },
  openGraph: {
    title,
    description,
    url: pageUrl,
    type: "website",
    siteName: "Relationsvarning",
    locale: "sv_SE",
  },
  twitter: {
    card: "summary",
    title,
    description,
  },
};

const structuredData = [
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${pageUrl}#website`,
    name: "Relationsvarning",
    url: pageUrl,
    inLanguage: "sv",
    description,
  },
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${pageUrl}#organization`,
    name: "Relationsvarning",
    url: pageUrl,
    description,
  },
];

type Test = {
  href: string;
  title: string;
  description: string;
  label?: string;
};

const neurodiversityTests: Test[] = [
  { href: "/adhd-test", title: "ADHD-test för vuxna", description: "Utforska uppmärksamhet, organisation, impulsivitet, inre rastlöshet, tid och vardagspåverkan med 30 frågor." },
  { href: "/autism-test", title: "Autismtest för vuxna", description: "Utforska socialt samspel, kommunikation, sensorik, förutsägbarhet, intressen och vardagspåverkan med 30 frågor." },
  { href: "/audhd-test", title: "AuDHD-test", label: "ADHD och autism samtidigt", description: "Utforska hur ADHD- och autismrelaterade drag samspelar hos dig – och om olika behov förstärker eller motverkar varandra." },
];

const relationshipTests: Test[] = [
  { href: "/test", title: "Relationstest – varningssignaler", description: "42 frågor om kontroll, manipulation, psykisk misshandel och andra återkommande mönster i en relation." },
  { href: "/psykisk-misshandel-relation/test", title: "Psykisk misshandel-test", description: "Undersök återkommande mönster av kontroll, hot, förnedring och psykisk nedbrytning." },
  { href: "/narcissist-i-en-relation", title: "Narcissist i en relation", description: "Undersök relationsmönster som manipulation, empatibrist, nedvärdering och starka reaktioner på kritik." },
  { href: "/anknytningstest", title: "Anknytningstest", description: "Utforska hur du reagerar på närhet, osäkerhet och känslomässigt avstånd i romantiska relationer." },
  { href: "/medberoendetest", title: "Medberoendetest", description: "Undersök mönster av självuppoffring, överansvar, svårigheter med gränser och fokus på partnerns behov." },
  { href: "/gaslightingtest/test", title: "Gaslightingtest", description: "Undersök mönster av förnekande, skuldvändning och ifrågasättande som kan få dig att tvivla på din upplevelse." },
  { href: "/traumabindningtest/test", title: "Traumabindningstest", description: "Utforska starka känsloband trots smärta, hopp om förändring och svårigheter att skapa avstånd i en relation." },
];

const wellbeingTests: Test[] = [
  { href: "/angest-test", title: "Ångesttest för vuxna", description: "Utforska ständig oro, kroppslig spänning, sömn, koncentration och vardagspåverkan med 30 frågor." },
  { href: "/ptsd-test", title: "PTSD-test", description: "30 frågor om återupplevande, undvikande, vaksamhet och andra reaktioner efter svåra upplevelser." },
  { href: "/hsp-test", title: "HSP-test", description: "Utforska överstimulering, sinnesintryck, känslor och återhämtning med 30 frågor om högkänslighet." },
  { href: "/iq-test", title: "IQ-test", label: "Kognitivt självtest", description: "40 frågor inom fem kognitiva områden. Få ett orienterande IQ-estimat och se din kognitiva profil." },
  { href: "/narcissism-sjalvtest", title: "Narcissism – självtest", label: "Självtest om egna drag", description: "Utforska egna narcissistiska drag och få en personlig profil inom sex områden." },
];

const testGroups = [
  { id: "npf-tests", eyebrow: "NPF och neurodiversitet", title: "ADHD, autism och AuDHD", description: "Utforska återkommande drag och behov kring fokus, vardag, socialt samspel och återhämtning.", tests: neurodiversityTests },
  { id: "relationship-tests", eyebrow: "Relationer och beteenden", title: "Mönster i nära relationer", description: "Få hjälp att sätta ord på det som känns otydligt, svårt eller återkommer i en relation.", tests: relationshipTests },
  { id: "wellbeing-tests", eyebrow: "Psykisk hälsa och självkännedom", title: "Vardag, mående och återhämtning", description: "Självtester om upplevelser, belastning och hur du fungerar i vardagen.", tests: wellbeingTests },
];

const homeGuides: HomeGuide[] = [
  { href: "/audhd", label: "Vad är AuDHD? ADHD och autism samtidigt", group: "NPF och neurodiversitet" },
  ...autismGuides.map((guide) => ({ href: `/${guide.slug}`, label: guide.label, group: "NPF och neurodiversitet" })),
  ...adhdGuides.map((guide) => ({ href: `/${guide.slug}`, label: guide.label, group: "NPF och neurodiversitet" })),
  { href: "/dissociation", label: "Dissociation – vad det är och hur det kan kännas", group: "Psykisk hälsa och välmående" },
  { href: "/prokrastinering", label: "Prokrastinering – varför vi skjuter upp", group: "Psykisk hälsa och välmående" },
  { href: "/exekutiva-funktioner", label: "Exekutiva funktioner – planering, arbetsminne och självreglering", group: "Psykisk hälsa och välmående" },
  { href: "/anknytning", label: "Anknytning i relationer", group: "Relationer och mönster" },
  { href: "/medberoende", label: "Medberoende – överansvar och gränser", group: "Relationer och mönster" },
  { href: "/psykisk-misshandel", label: "Psykisk misshandel — tecken, exempel och hjälp", group: "Psykiskt våld och stöd" },
  { href: "/psykiskt-vald", label: "Psykiskt våld — guide till beteenden, lagen och stöd", group: "Psykiskt våld och stöd" },
  { href: "/tecken-pa-psykopat", label: "Tecken på att du lever med en psykopat", group: "Relationer och mönster" },
  { href: "/gaslighting-relation", label: "Gaslighting i relationer — tecken, exempel och vad du kan göra", group: "Manipulation och påverkan" },
  { href: "/narcissist-i-en-relation", label: "Narcissist i en relation — tecken, beteenden och varningssignaler", group: "Relationer och mönster" },
  { href: "/manipulativ-partner", label: "Hur vet man om någon är manipulativ?", group: "Manipulation och påverkan" },
  { href: "/kontrollerande-relation", label: "Varför känner jag mig kontrollerad i min relation?", group: "Relationer och mönster" },
  { href: "/psykopatiska-drag-relation", label: "Psykopatiska drag i relation — tidiga signaler", group: "Relationer och mönster" },
  { href: "/silent-treatment-relation", label: "Silent treatment i relation — när tystnad blir makt", group: "Manipulation och påverkan" },
  { href: "/love-bombing-relation", label: "Love bombing i relation — när intensitet blir manipulation", group: "Manipulation och påverkan" },
  { href: "/destruktivt-forhallande", label: "Destruktivt förhållande — tecken och mönster", group: "Relationer och mönster" },
  { href: "/skillnad-psykopat-narcissist", label: "Skillnad på psykopat och narcissist", group: "Relationer och mönster" },
  { href: "/psykisk-misshandel-relation", label: "Psykisk misshandel i relation — tecken, mönster och konsekvenser", group: "Psykiskt våld och stöd" },
  { href: "/vald-i-nara-relation", label: "Våld i nära relation — tecken och var du kan få hjälp", group: "Psykiskt våld och stöd" },
  { href: "/jag-ar-radd-att-min-partner-ska-sla-mig", label: "Jag är rädd att min partner ska slå mig — vad kan jag göra?", group: "Psykiskt våld och stöd" },
  { href: "/traumabindning-i-relation", label: "Traumabindning i en relation — tecken och varför det är svårt att lämna", group: "Manipulation och påverkan" },
  { href: "/svartsjuk-partner", label: "Svartsjuk partner — när oro blir kontroll", group: "Relationer och mönster" },
  { href: "/stanna-eller-ga", label: "Stanna eller gå — strukturera dina frågor", group: "Relationer och mönster" },
  { href: "/granser-i-relation", label: "Gränser i relationer", group: "Relationer och mönster" },
  { href: "/stonewalling-relation", label: "Stonewalling och känslomässig nedstängning", group: "Manipulation och påverkan" },
  { href: "/adhd-och-relationer", label: "ADHD och relationer", group: "NPF och neurodiversitet" },
];

export default async function Landing() {
  await connection();
  const featured = weeklyBook(new Date());
  return (
    <main className={styles.home}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      <section className={styles.hero} aria-labelledby="home-heading">
        <div className={styles.heroGrid}>
          <div className={styles.heroCopy}>
            <p className={styles.heroEyebrow}>Självtester, guider och verktyg</p>
            <h1 id="home-heading">Förstå dig själv. Förstå dina relationer.</h1>
            <p className={styles.heroIntro}>Utforska självtester, guider och böcker om ADHD, autism, AuDHD, relationer och psykisk hälsa. Våra självtester är anonyma och ger direkt resultat.</p>

            <nav className={styles.quickStart} aria-label="Hitta rätt test direkt">
              <p>Hitta rätt direkt</p>
              <div>
                <QuickLink href="/adhd-test" label="ADHD-test" />
                <QuickLink href="/autism-test" label="Autismtest" />
                <QuickLink href="/audhd-test" label="AuDHD-test" />
                <HomeScrollLink targetId="relationship-tests" className={styles.quickLink}>
                  Relationstester <span className={styles.quickArrow} aria-hidden="true">→</span>
                </HomeScrollLink>
              </div>
            </nav>
            <HomeScrollLink targetId="relationship-tests" className={styles.allTestsLink}>Utforska fler tester <span aria-hidden="true">→</span></HomeScrollLink>
            <Link href="/bocker" className={styles.booksShortcut}>
              <span className={styles.booksShortcutIcon} aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" focusable="false">
                  <path d="M4.5 5.75A2.75 2.75 0 0 1 7.25 3H19.5v15.5H7.25a2.75 2.75 0 0 0-2.75 2.75V5.75Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
                  <path d="M7.25 3v15.5M10.5 7h5.5M10.5 10h5.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
              </span>
              <span className={styles.booksShortcutText}>
                <strong>Upptäck våra böcker</strong>
                <small>Fyra e-böcker om ADHD, autism, AuDHD och övertänkande</small>
              </span>
              <span className={styles.booksShortcutArrow} aria-hidden="true">→</span>
            </Link>
          </div>

          {featured && <WeeklyBook book={featured} />}
        </div>
      </section>

      <section id="test-directory" aria-labelledby="tests-heading" className={`${styles.section} ${styles.testDirectory} scroll-mt-24`}>
        <p className={styles.eyebrow}>Utforska testerna</p>
        <h2 id="tests-heading">Välj det du vill förstå bättre</h2>
        <p className={styles.sectionIntro}>Alla tester är anonyma och leder direkt till en egen testlandning. Välj ett område som känns relevant för dig just nu.</p>
        <div className={styles.testGroups}>
          {testGroups.map((group) => (
            <section key={group.id} id={group.id} className={styles.testGroup} aria-labelledby={`${group.id}-heading`}>
              <p className={styles.eyebrow}>{group.eyebrow}</p>
              <h3 id={`${group.id}-heading`}>{group.title}</h3>
              <p>{group.description}</p>
              <TestLinks tests={group.tests} />
            </section>
          ))}
        </div>
      </section>

      <section id="bocker" aria-labelledby="books-heading" className={`${styles.section} ${styles.books}`}>
        <div className={styles.booksHeading}>
          <p className={styles.eyebrow}>Böcker och verktyg</p>
          <h2 id="books-heading">För dig som vill använda det du lärt dig</h2>
          <p>Berättelser om livet som det är och guider för dig som vill förstå mer eller pröva något i din egen takt.</p>
        </div>
        <div className={styles.bookGrid}>
          {bookCheckoutEnabled(liteAutismEdition) && <article className={styles.bookCard}>
            <Image src={LITE_AUTISM_BOOK.cover} alt={`Omslag till ${LITE_AUTISM_BOOK.title}`} width={LITE_AUTISM_BOOK.width} height={LITE_AUTISM_BOOK.height}
              sizes="(max-width: 700px) min(100vw - 5rem, 250px), 280px" className={styles.bookMockup} />
            <p className={styles.eyebrow}>Ny e-bok · 149 kr</p><h3>{LITE_AUTISM_BOOK.title}</h3>
            <p>Ellie Lind om maskering, vänskap och hur svårt det kan vara att svara på ett sms om efterrätt.</p>
            <Link href={LITE_AUTISM_BOOK.path} className={styles.bookLink}>Läs mer om boken <span aria-hidden="true">→</span></Link>
          </article>}
          <AudhdBookCard />
          <article className={styles.bookCard}>
            <Image src="/adhd-deluxe/mockup.png" alt="ADHD DELUXE – Jobba smartare. Inte hårdare. Av Elias Voss" width={1064} height={1479} sizes="(max-width: 700px) min(100vw - 5rem, 250px), 280px" className={styles.bookMockup} />
            <p className={styles.eyebrow}>Digital bok · 120 sidor</p><h3>ADHD DELUXE</h3><p>Jobba smartare. Inte hårdare. 28 verktyg och 10 arbetsblad för vardagen med ADHD.</p>
            <Link href="/adhd-deluxe" className={styles.bookLink}>Upptäck boken</Link>
          </article>
          <article className={styles.bookCard}>
            <Image src="/autism-all-inclusive-mockup.png" alt="AUTISM ALL INCLUSIVE av Elias Voss" width={1205} height={1305} sizes="(max-width: 700px) min(100vw - 5rem, 250px), 280px" className={styles.bookMockup} />
            <p className={styles.eyebrow}>Digital bok och ifyllbara arbetsblad</p><h3>AUTISM ALL INCLUSIVE</h3><p>En färgstark guide till en lättare vardag. 52 sidor och ett separat A4-häfte med arbetsblad.</p>
            <Link href="/autism-bok" className={styles.bookLink}>Läs mer om boken <span aria-hidden="true">→</span></Link>
          </article>
          {bookCheckoutEnabled() && <article className={styles.bookCard}>
            <Image src={overthinkingBook.cover} alt={`Omslag till ${overthinkingBook.title}`} width={640} height={960}
              sizes="(max-width: 700px) min(100vw - 5rem, 250px), 280px" className={styles.bookMockup} />
            <p className={styles.eyebrow}>Digital bok · 149 kr</p><h3>{overthinkingBook.title}</h3>
            <p>Adrian Falk om oro, ältande och övertänkande. Sju verktyg och en fjortondagarsplan.</p>
            <Link href={overthinkingBook.path} className={styles.bookLink}>Läs mer om boken</Link>
          </article>}
        </div>
      </section>

      <HomeTools />

      <section aria-labelledby="method-heading" className={`${styles.section} ${styles.method}`}>
        <div className={styles.methodPanel}>
          <div className={styles.methodIntro}>
            <p className={styles.eyebrow}>Metodik och kunskapsbas</p>
            <h2 id="method-heading">Mer än bara en poängsumma.</h2>
            <p>Våra tester bygger på etablerad kunskap och strukturerade analysmodeller. Dina svar analyseras inom flera områden och vägs samman för att identifiera personliga mönster, styrkor och svårigheter.</p>
            <Link href="/metodik" className={styles.textLink}>Så bygger vi våra tester <span aria-hidden="true">→</span></Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="guides-heading" className={`${styles.section} ${styles.guides}`}>
        <p className={styles.eyebrow}>Guider och kunskap</p>
        <h2 id="guides-heading">Läs vidare i din egen takt</h2>
        <p className={styles.sectionIntro}>Fördjupa dig i NPF, relationer och psykisk hälsa med guider som ger sammanhang, begrepp och nästa steg.</p>
        <HomeGuideDirectory guides={homeGuides} />
      </section>

      <div className="mx-auto max-w-5xl px-4 sm:px-6"><NewsletterSignup source="home" /></div>
      <section className={styles.closing} aria-labelledby="closing-heading">
        <p className={styles.eyebrow}>Ett stöd för självreflektion</p><h2 id="closing-heading">Börja där det känns mest relevant för dig.</h2><p>Välj ett test, läs en guide eller ta ett steg i taget.</p>
        <HomeScrollLink targetId="test-directory" className={styles.primary}>Se alla tester <span aria-hidden="true">→</span></HomeScrollLink>
        <p className={styles.closingMeta}>Anonymt · Ingen registrering · Direkt resultat</p>
      </section>
    </main>
  );
}

function QuickLink({ href, label }: { href: string; label: string }) {
  return <Link href={href} className={styles.quickLink}>{label}<span className={styles.quickArrow} aria-hidden="true">→</span></Link>;
}

function TestLinks({ tests }: { tests: Test[] }) {
  return <ul className={styles.testLinks}>{tests.map((test) => (
    <li key={test.href}><Link href={test.href} className={styles.testLink}>
      <span>{test.label && <span className={styles.testLabel}>{test.label}</span>}<strong className={styles.testTitle}>{test.title}</strong><span className={styles.testDescription}>{test.description}</span></span>
      <span className={styles.testArrow} aria-hidden="true">→</span>
    </Link></li>
  ))}</ul>;
}
