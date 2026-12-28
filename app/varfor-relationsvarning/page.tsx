import type { Metadata } from "next";
import Link from "next/link";
import EditorialSurface from "../_components/EditorialSurface";
import { isNpfTest, NpfQualityCards, NpfResultExample, npfTestKeys, npfTests, premiumButton, premiumSecondary, premiumShell, premiumStyles as styles } from "../_components/NpfPremium";
import { textLink } from "../_components/ContentGuide";
import NpfLandingLink from "../_components/NpfLandingLink";

export const metadata: Metadata = {
  title: "Varför Relationsvarning? | Självinsikt på dina villkor",
  description: "Se exempel på fullständiga rapporter för ADHD-, autism- och AuDHD-testen och läs hur vi utvecklar och granskar dem.",
  alternates: { canonical: "https://www.relationsvarning.se/varfor-relationsvarning" },
};

export default async function WhyRelationsvarning({ searchParams }: { searchParams: Promise<{ test?: string | string[] }> }) {
  const { test } = await searchParams;
  const selected = isNpfTest(test) ? test : null;
  const choices = selected ? [selected, ...npfTestKeys.filter(key => key !== selected)] : [...npfTestKeys];

  return <EditorialSurface><main className={premiumShell}>
    <nav aria-label="Brödsmulor" className="text-sm text-neutral-600"><Link href="/" className={textLink}>Relationsvarning</Link> / <span aria-current="page">Varför Relationsvarning?</span></nav>
    <header className={styles.trustHero}>
      <p className={styles.eyebrow}>Varför Relationsvarning?</p>
      <h1>Vi vill bli Sveriges mest pålitliga plattform för självinsikt.</h1>
      <p className={styles.headline}>Kostnadsfria självtest med personlig förhandsvisning</p>
      <p className={styles.intro}>Se hur dina svar fördelar sig över olika områden inom ADHD, autism eller AuDHD. Vi beskriver hur varje test räknar fram sitt resultat och vad poängen betyder.</p>
      <div className={styles.actions}>
        {selected ? <NpfLandingLink href={`${npfTests[selected].path}/test`} source="/varfor-relationsvarning" action="return_to_test" className={premiumButton}>Starta testet <span aria-hidden="true">→</span></NpfLandingLink> : <Link href="#valj-test" className={premiumButton}>Hitta rätt självtest <span aria-hidden="true">↓</span></Link>}
        <NpfLandingLink href="#rapportexempel" source="/varfor-relationsvarning" action="report_example" className={premiumSecondary}>Se exempel på resultat</NpfLandingLink>
      </div>
    </header>
    <NpfQualityCards />

    <div className={styles.featureGrid}>
      <section>
        <h2>Vad du får direkt</h2>
        <p>När du svarat på alla frågor får du en kostnadsfri personlig förhandsvisning baserad på två av dina svar. Den fullständiga rapporten med övergripande svarsmönster och samtliga delområden kostar 79 SEK som engångsköp.</p>
      </section>
      <section>
        <h2>Så kan du använda resultatet</h2>
        <p>Jämför dina delresultat och fundera på i vilka situationer du känner igen dig mest. Självtesterna är till för reflektion och kan inte ställa en diagnos.</p>
      </section>
      <section>
        <h2>Fem förbättringar, verifierade i 4 500 jämförelser</h2>
        <p>Efter vår interna metodgranskning den 26 november 2026 förbättrade vi återkopplingen i alla tre test. ADHD-rapporten beskriver tydligare när svårigheter återkommer i flera delar av livet. Autismtestet lyfter ett högt delområde även vid låg helhet. AuDHD-rapporten hanterar osäkra svar, två höga index och olika besked om vardagspåverkan tydligare.</p>
        <p>I 4 500 jämförelser kontrollerade vi att huvudpoängen var oförändrade efter korrigeringarna. Vi kontrollerade också att betalstatus inte påverkar själva beräkningen.</p>
      </section>
      <section>
        <h2>Öppen metod och fortsatt utveckling</h2>
        <p>Med stöd av COSMIN:s metodik har vi internt granskat frågornas relevans, täckning och begriplighet. Systematiska tekniska kontroller hjälper oss att fånga när en rapport säger mer än svaren ger stöd för. Vi fortsätter investera i metodik, analys och innehåll.</p>
        <p>Testen är självskattningar för vuxna. Klinisk träffsäkerhet kräver separat validering. <Link href="/metodik#kvalitetsarbete-npf" className={textLink}>Läs om vårt kvalitetsarbete</Link>.</p>
        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm">{npfTestKeys.map(key => <li key={key}><Link className={textLink} href={npfTests[key].method}>Metodik för {npfTests[key].name}</Link></li>)}</ul>
      </section>
    </div>

    <section id="rapportexempel" className="mt-10 scroll-mt-6">
      <h2 className="text-3xl font-semibold">Exempel på fullständiga rapporter</h2>
      <div className={styles.examples}>{choices.map(key => <NpfResultExample key={key} test={key} />)}</div>
    </section>

    <section id="valj-test" className={`${styles.end} scroll-mt-6`}>
      <h2>{selected ? `Redo att börja med ${npfTests[selected].name}?` : "Välj en självskattning som passar dig"}</h2>
      <p>Du kan börja direkt och få en kostnadsfri personlig förhandsvisning. Fullständig rapport kostar 79 SEK som engångsköp.</p>
      <div className={styles.actions}>{choices.map(key => <NpfLandingLink key={key} href={`${npfTests[key].path}/test`} source="/varfor-relationsvarning" action="return_to_test" className={key === selected ? premiumButton : premiumSecondary}>{npfTests[key].title}</NpfLandingLink>)}</div>
      {selected && <p><Link href={npfTests[selected].path} className={textLink}>Tillbaka till {npfTests[selected].title}</Link></p>}
    </section>
  </main></EditorialSurface>;
}
