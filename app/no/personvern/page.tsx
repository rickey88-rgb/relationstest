import Link from "next/link";
import { getLegalIdentity } from "../../_content/legalIdentity";
import { firstPartyEnabled } from "../../_analytics/firstParty";
import { norwegianMetadata } from "../_components/norwegianSeo";

export const metadata = norwegianMetadata("/no/personvern", "Personvern", "Hvordan Relationsvarning behandler opplysninger i den norske selvtesten og bokhandelen.", { private: true });

export default function Page() {
  const identity = process.env.LEGAL_RESPONSIBLE_NAME?.trim() && process.env.LEGAL_BUSINESS_ADDRESS?.trim() ? getLegalIdentity() : null;
  return <main className="mx-auto max-w-3xl space-y-7 px-5 py-12 leading-7">
    <h1 className="text-4xl font-semibold">Personvern</h1>
    <p>Relationsvarning drives fra Sverige. {identity && <>{identity.name}, {identity.postalAddress}, er behandlingsansvarlig. </>}Du kan kontakte oss på <a className="underline" href="mailto:support@relationsvarning.se">support@relationsvarning.se</a>.</p>
    <section className="space-y-3"><h2 className="text-2xl font-semibold">Selvtesten og rapporten</h2>
      <p>Nettleseren lagrer svarene lokalt slik at du kan fortsette senere. Når du velger å kjøpe rapporten og samtykker uttrykkelig til behandlingen, sender nettleseren svarene til oss for å gjøre rapporten tilgjengelig. Svarene kan inneholde helseopplysninger. De lagres kryptert i et midlertidig kjøpsutkast i opptil sju dager. Nettleseren bruker nødvendige informasjonskapsler for å åpne riktig rapport etter betaling.</p>
      <p>Du kan trekke samtykket til behandling av testsvar tilbake ved å kontakte oss. Da kan det bli umulig å åpne rapporten på nytt. Du kan selv slette den lokale kopien via nettleserens innstillinger.</p>
    </section>
    <section className="space-y-3"><h2 className="text-2xl font-semibold">Betaling og levering</h2>
      <p>Stripe håndterer betalingen og betalingsopplysningene. Vi behandler kjøpsreferanse, pris og betalingsstatus for å levere kjøpet, gi kundestøtte og oppfylle regnskapsplikten. Resend leverer e-post med lenker til kjøpet. Vi bruker Vercel til nettstedet og Supabase til databasen og privat lagring av e-boka. Leverandører kan bruke underleverandører utenfor EØS. Kontakt oss for opplysninger om overføringsgrunnlag.</p>
    </section>
    <section id="statistikk" className="space-y-3"><h2 className="text-2xl font-semibold">Valgfri intern statistikk</h2>
      {firstPartyEnabled ? <>
        <p>Med samtykke etter GDPR artikkel 6 nr. 1 a teller vi sidevisninger, fanebesøk, brede trafikkilder, kategorier for inngangssider og besøk fra forhåndsgodkjente kampanjelenker. Fanen husker siste måletid for å anslå nye besøk etter 30 minutters inaktivitet.</p>
        <p>Intern produktstatistikk teller innganger, teststarter, trinn i testen, fullføringer, visninger av resultat eller tilbud og kassetrinn per produkt. Produktvalg kan si noe om helse. Derfor krever vi at du er minst 18 år og gir uttrykkelig samtykke etter GDPR artikkel 6 nr. 1 a og artikkel 9 nr. 2 a. Valget påvirker ikke testen, kjøpet eller rapporttilgangen.</p>
        <p>Intern statistikk utelater svar, skårer, kontoer, fullstendige nettadresser og kjøps-ID-er. Tellerne kobles ikke til enkeltbetalinger. Vercel behandler tekniske tilkoblingsdata for driften. Supabase lagrer tellere som slettes etter to døgn for minutttall og 365 dager for dagstall. Bare autoriserte administratorer ser gruppetall.</p>
        <p>Google Analytics krever et eget valg. Når måling i nettleseren tilbys, bruker Google en statistikkcookie med en tilfeldig nettleserkode i opptil 90 dager etter siste måling. Google får besøk, sidevisninger og begrensede trafikkilder for utvalgte offentlige sider. Etter samtykke til utvidet måling inngår også IQ-testen med faste hendelser for start, fullføring, vist rapporttilbud og åpning av kassen. Google Analytics behandler tilkoblings- og enhetsopplysninger for målingen. Måling uten statistikkcookie omfatter bare startsiden og bokoversikten med en midlertidig øktkode. Helserelaterte tester, kontoer, svar, resultater, forsøk-ID-er og fullførte kjøp inngår ikke. Samtykket kan trekkes tilbake under Statistikkinnstillinger.</p>
        <p>Valgene lagres i nettleseren. Du kan endre eller trekke dem tilbake i Statistikkinnstillinger nederst på siden. Da stopper ny måling for valget du trekker tilbake. Tidligere gruppetall har ingen individuell kobling og kan bli lagret frem til sletting.</p>
      </> : <p>Den interne statistikkinnsamlingen er satt på pause.</p>}
    </section>
    <section className="space-y-3"><h2 className="text-2xl font-semibold">Dine rettigheter</h2>
      <p>Du kan be om innsyn, retting, sletting eller begrensning, og om å få utlevert opplysninger der reglene gir deg rett til det. Du kan klage til en tilsynsmyndighet, for eksempel Datatilsynet i Norge eller Integritetsskyddsmyndigheten i Sverige. Opplysninger vi må beholde etter loven kan lagres videre.</p>
    </section>
    <Link href="/no/kjopsvilkar" className="underline">Kjøpsvilkår</Link>
  </main>;
}
