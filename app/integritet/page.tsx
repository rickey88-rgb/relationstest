import type { Metadata } from "next";
import Link from "next/link";
import { firstPartyEnabled } from "../_analytics/firstParty";
import { conversionSandboxStudy } from "../_analytics/conversionPilot.server";
export const metadata: Metadata = {
  title: "Integritetspolicy | Relationsvarning",
  description: "Läs hur Relationsvarning hanterar uppgifter, testsvar och lokal lagring samt hur du kontaktar oss i integritetsfrågor.",
  alternates: {
    canonical: "https://www.relationsvarning.se/integritet",
  },
};


export default function IntegritetPage() {
  const study = conversionSandboxStudy();
  return (
    <main
      style={{
        maxWidth: 760,
        margin: "0 auto",
        padding: 24,
        fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Arial",
        lineHeight: 1.7,
      }}
    >
      <h1 style={{ marginTop: 0, fontSize: 28, fontWeight: 900 }}>
        Integritetspolicy
      </h1>

      <p style={{ opacity: 0.85 }}>
        Här beskriver vi hur vi hanterar uppgifter när du använder våra tester och Mina sidor.
      </p>

      <p style={{ opacity: 0.9 }}>
        Uppgifter om personuppgiftsansvarig och kontakt finns på sidan{" "}
        <Link href="/juridisk-information" style={{ textDecoration: "underline" }}>Juridisk information</Link>.
      </p>

      <h2 style={{ marginTop: 22, fontSize: 18 }}>1. Vilka uppgifter vi hanterar</h2>
      <ul style={{ opacity: 0.9 }}>
        <li>
          <b>Betalningsuppgifter:</b> hanteras av Stripe (vi ser inte dina fullständiga
          kortuppgifter).
        </li>
        <li>
          <b>Testdata lokalt:</b> för att testet ska fungera kan viss data sparas i din
          webbläsare (t.ex. via localStorage) så att du inte tappar dina svar vid refresh.
        </li>
        <li><b>Frivilligt konto:</b> Supabase hanterar din inloggning via mejllänk. Köp som du själv kopplar till kontot sparas separat från analysens underlag.</li>
      </ul>

      <h2 style={{ marginTop: 22, fontSize: 18 }}>2. Testsvar, analyser och Mina sidor</h2>
      <p style={{ opacity: 0.9 }}>För nya köp i Mina sidors testflöde behandlas testsvar och analyser direkt i Supabase. Svaren lagras krypterat med testets och rapportens version så att samma resultat kan återskapas. Uppgifterna kan röra din hälsa. Köp- och betalningsreferenser hanteras separat från testsvar och rapporter. Alla våra 15 betaltester omfattas. Ingen PLUS-prenumeration krävs för att se köpta resultat.</p>
      <p style={{ opacity: 0.9 }}>Du kan genomföra testet och köpa resultatet utan konto. För den tillfälliga gästleveransen ber vi om ditt uttryckliga samtycke till behandlingen. Gäståtkomsten gäller högst sju dagar. Därefter spärras åtkomsten och underlaget gallras dagligen. Säkerhetskopior kan finnas kvar under en begränsad tid efter gallringen.</p>
      <p style={{ opacity: 0.9 }}>Du kan begära en engångslänk till den mejladress som hör till ditt verifierade köp för att återöppna din analys utan konto. Länken gäller i högst 15 minuter och kan aldrig förlänga analysens ursprungliga sjudagarsperiod. Vi sparar tillfälliga tekniska uppgifter för att verifiera och begränsa återställningar; de tas bort med gästunderlaget.</p>
      <h3 style={{ marginTop: 18, fontSize: 16 }}>Frivillig kontosparning i högst tolv månader</h3>
      <p style={{ opacity: 0.9 }}>Efter köpet kan du separat och frivilligt samtycka till att spara alla dina testsvar och din fullständiga analys på ditt konto. Resultaten finns kvar när du loggar ut. Ett aktivt konto förlänger inte lagringstiden: kontoåtkomsten upphör senast tio dagar före tolv månader från sparningen. Den sista dagen visas på Mina sidor. Marginalen används för daglig gallring och sju dagars säkerhetskopiering.</p>
      <p style={{ opacity: 0.9 }}>Du kan radera en sparad analys och återkalla lagringssamtycket på Mina sidor. Då tas även dess kvarvarande gästkopia bort. Köp- och betalningsuppgifter innehåller inga svar eller rapporter och raderas inte automatiskt tillsammans med analysen. Kontakta support@relationsvarning.se för hjälp med konto, kvarvarande kopior eller andra dataskyddsrättigheter. Återkallandet påverkar inte lagligheten av tidigare behandling.</p>
      <h3 style={{ marginTop: 18, fontSize: 16 }}>Samtyckesbevis, köphistorik och säkerhetskopior</h3>
      <p style={{ opacity: 0.9 }}>Vi dokumenterar samtyckets version och tidpunkt tillsammans med det underlag som samtycket gäller. Uppgifterna sparas bara så länge motsvarande underlag finns kvar: gästunderlag enligt sjudagarsflödet och kontosparat underlag i högst tolv månader. När underlaget raderas tas även dessa samtyckesuppgifter bort. Vi sparar ingen separat långvarig kopia av samtyckesbeviset efter raderingen.</p>
      <p style={{ opacity: 0.9 }}>Köphistorik sparas endast så länge den behövs för kundservice, köpverifiering eller rättsliga skyldigheter. Behovet prövas vid konto- och raderingsärenden samt vid en årlig manuell genomgång. Uppgifter som inte längre behövs tas bort. Eventuellt bokföringsunderlag hålls separat och följer tillämpliga lagkrav. Analysens tidsgräns innebär inte automatisk radering av köphistorik.</p>
      <p style={{ opacity: 0.9 }}>Raderade analyser kan finnas kvar tills skyddade säkerhetskopior löper ut. En separat privat raderingsjournal hindrar att de åter visas efter återställning. Journalen innehåller en skyddad teknisk referens och raderingstid, inga testsvar eller mejladresser. Raderingskvitton skyddas i 400 dagar. Journalen har detta särskilda återställningsändamål och är inte ett samtyckesregister.</p>
      <p style={{ opacity: 0.9 }}>Äldre köp och återställningslänkar behåller sina befintliga flöden och importeras inte till Mina sidor. I äldre tester kan svar finnas lokalt i webbläsaren; äldre AuDHD-flöden använder också krypterad serverlagring med sju dagars giltighet. Kontakta oss om du behöver hjälp med dessa uppgifter.</p>
      <h3 style={{ marginTop: 18, fontSize: 16 }}>Varför uppgifterna behandlas och av vilka</h3>
      <p style={{ opacity: 0.9 }}>Nödvändig köp- och kontoadministration behandlas för att fullgöra avtalet med dig. Behandling av testsvar och analyser bygger på ditt samtycke, och på ditt uttryckliga samtycke när uppgifterna rör hälsa. Gästleverans och frivillig kontosparning är separata val. Eventuella uppgifter som måste bevaras enligt lag behandlas för den rättsliga skyldigheten.</p>
      <p style={{ opacity: 0.9 }}>Supabase hanterar konto, databas och känslig analysbehandling; Stripe betalningar; Resend inloggningsmejl; Cloudflare R2 raderingsjournalen. Vercel levererar webbplatsen och befintliga äldre flöden. Healthchecks får tomma driftpingar. I det nya testflödet skickas testsvar, rapporter och inloggningstoken direkt mellan webbläsaren och Supabase. Leverantörer kan använda underleverantörer och behandling utanför EU/EES kan förekomma. Kontakta oss för information om tillämpliga biträdesavtal och överföringsskydd.</p>
      <p style={{ opacity: 0.9 }}>Testsvar och sparade analyser används inte för reklam eller besöks- och produktstatistik. Mina sidor och inloggningsflödet är undantagna från den frivilliga besöksmätningen.</p>
      {process.env.IQ2_LAUNCH_APPROVED === "true" && <p style={{ opacity: 0.9 }}>IQ 2.0 sparar testsvar och svarstider krypterat i högst sju dagar för att genomföra testet och återuppta samma försök. Om du separat samtycker till intern kalibrering sparas en skyddad kopia i högst 180 dagar. Uppgifterna används för att utvärdera testets uppgifter och modell. Du kan återkalla kalibreringssamtycket i slutvyn under försökets giltighetstid, eller därefter via support med din försöksreferens. Läs mer om <Link href="/iq-test/fordjupning#kalibrering">kalibreringslagring och återkallelse</Link>.</p>}
      <h3 style={{ marginTop: 18, fontSize: 16 }}>Dina rättigheter</h3>
      <p style={{ opacity: 0.9 }}>Du kan begära tillgång till dina uppgifter, rättelse, radering, begränsning och, där det är tillämpligt, dataportabilitet eller invända mot behandling. Du kan återkalla samtycke när som helst. Skriv till support@relationsvarning.se. Vi kan behöva kontrollera din identitet för att skydda dina uppgifter. Du kan också lämna klagomål till Integritetsskyddsmyndigheten, IMY.</p>

      <h2 style={{ marginTop: 22, fontSize: 18 }}>3. Cookies och lokal lagring</h2>
      <p style={{ opacity: 0.9 }}>
        Tjänsten kan använda lokal lagring (t.ex. localStorage) för att komma ihåg testets
        status. Du kan rensa detta genom att rensa webbplatsdata i din webbläsare.
      </p>

      <h3 id="statistik" style={{ marginTop: 18, fontSize: 16 }}>Valfri intern statistik</h3>
      {firstPartyEnabled ? <>
        <p>Besöksstatistik räknar sidvisningar, flikbesök, breda trafikkällor, kategorier av landningssidor och besök från förhandsgodkända kampanjlänkar. Fliken sparar senaste mättid för att uppskatta nya besök efter 30 minuters inaktivitet. Den rättsliga grunden är frivilligt samtycke enligt GDPR artikel 6.1 a.</p>
        <p>Intern produktstatistik räknar landningar, starter, steg genom ett test, slutföranden, visningar av resultat eller erbjudanden och kassasteg per produkt. Produktval kan antyda hälsa. Därför kräver vi att du är minst 18 år och lämnar ett separat uttryckligt samtycke enligt GDPR artikel 6.1 a och 9.2 a. Valet påverkar inte test, köp eller rapportåtkomst.</p>
        <p>Den interna statistiken utesluter testsvar, poäng, konton, fullständiga webbadresser och köpidentifierare. Räknarna kopplas inte till enskilda betalningar. Vercel hanterar tekniska anslutningsuppgifter för webbdriften. Supabase sparar räknare som gallras efter två dygn för minutsummor och 365 dagar för dagsummor. Behöriga administratörer ser gruppstatistik.</p>
        <p>Google Analytics kräver ett eget val. När webbläsarmätning erbjuds använder Google en statistikkaka med en slumpad webbläsarkod i upp till 90 dagar sedan senaste mätningen. Google får besök, sidvisningar och begränsade trafikkällor för utvalda publika sidor. Efter samtycke till den utökade mätningen ingår även IQ-testet med fasta händelser för start, slutförande, visat rapporterbjudande och start av kassan. Google Analytics behandlar anslutnings- och enhetsuppgifter för mätningen. Vid mätning utan statistikkaka omfattas endast startsidan och boköversikten med en tillfällig sessionskod. Hälsorelaterade test, konton, svar, resultat, försöks-ID och genomförda köp ingår inte. Samtycke kan återkallas under Statistikinställningar.</p>
        <p>Valen sparas i din webbläsare. Under Statistikinställningar i sidfoten kan du ändra eller återkalla dem när som helst. Vid återkallelse upphör ny mätning och flikens senaste mättid rensas om du återkallar besöksstatistiken. Tidigare gruppsummor saknar individuell koppling och kan ligga kvar till gallring.</p>
      </> : <p>Den interna statistikinsamlingen är pausad.</p>}
      {study?.id === "sv-audhd-v1" && <section aria-labelledby="audhd-pilot">
        <h3 id="audhd-pilot" style={{ marginTop: 18, fontSize: 16 }}>Frivillig statistik för svenska AuDHD-testet i testmiljön</h3>
        <p>Den planerade piloten omfattar personer som intygar att de är minst 18 år. Den pågår i 30 dagar och använder ett separat uttryckligt samtycke enligt GDPR artikel 6.1 a och 9.2 a. Syftet är att förstå vilka steg i test- och köpflödet som används. Valet påverkar varken test, köp eller rapportåtkomst.</p>
        <p>En slumpkod länkar besök, bred trafikkategori, teststart, slutförande, visning av rapporterbjudandet och ett eventuellt verifierat köp. Statistikunderlaget utesluter svar, resultat och kontouppgifter. Det skickas ingen pilotstatistik till Google Analytics eller Stripe. Den interna statistiken hanteras i webb- och databasdriften hos Vercel och Supabase. Endast behöriga administratörer ser skyddade gruppsummor. Här görs inga automatiserade beslut om dig.</p>
        <p>Koden används i högst sju dagar och användningen upphör när piloten stänger. Kodanknutna uppgifter gallras ur statistikdatabasen inom 17 dagar vid normal drift. Gruppstatistik sparas högst 180 dagar. Återkalla i sidfoten under Frivillig konverteringsmätning. Då stoppas ny mätning i webbläsaren och dess aktiva koppling raderas när begäran når servern. Redan anonymiserade summor kan vara kvar. Återkallelsen påverkar inte tidigare laglig behandling.</p>
        <p>Personuppgiftsansvarig och kontakt finns under <Link href="/juridisk-information">Juridisk information</Link>. Du kan begära tillgång, rättelse, radering, begränsning och, när det är tillämpligt, dataportabilitet via <a href="mailto:support@relationsvarning.se">support@relationsvarning.se</a>. Skicka inga testsvar. Du kan lämna klagomål till <a href="https://www.imy.se/privatperson/utfora-arenden/lamna-ett-klagomal/" rel="noreferrer">IMY</a>. Produktionsbesked om biträden, överföringar och säkerhetskopior tillkommer före eventuell start.</p>
      </section>}

      <h2 style={{ marginTop: 22, fontSize: 18 }}>4. Betalningsleverantör (Stripe)</h2>
      <p style={{ opacity: 0.9 }}>
        Betalning hanteras av Stripe. Stripe behandlar betalningsuppgifter enligt sina
        egna villkor och integritetspolicy.
      </p>

      <h2 style={{ marginTop: 22, fontSize: 18 }}>5. Kontakt</h2>
      <p style={{ opacity: 0.9 }}>
        Frågor om integritet:{" "}
        <a href="mailto:support@relationsvarning.se">support@relationsvarning.se</a>
      </p>

      <nav aria-label="Sidnavigation" style={{ marginTop: 24, fontSize: 13 }}>
        <Link href="/" style={{ textDecoration: "underline" }}>Till startsidan</Link>
        {" · "}
        <Link href="/villkor" style={{ textDecoration: "underline" }}>Villkor</Link>
      </nav>

      <p style={{ marginTop: 26, fontSize: 12, opacity: 0.7 }}>
        Senast uppdaterad: 2026-10-30
      </p>
    </main>
  );
}
