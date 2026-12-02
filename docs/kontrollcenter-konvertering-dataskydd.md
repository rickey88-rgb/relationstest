# Dataskyddsbedömning för konverteringspiloten

**Beslutsunderlag till Relationsvarning, 1 december 2026.** Utgångsläget är syntetiska tester. Bedömningen behöver fastställas av den personuppgiftsansvarige innan verkliga besökare eller betalningar ingår.

## Ändamål och nödvändighet

Mät hur ofta frivilligt uppmätta besökare börjar och slutför ett test, ser betalväggen och gör ett verifierat köp. Utfallet används för att hitta avhopp och jämföra pris- och betalväggsversioner i ett behörighetsskyddat Kontrollcenter. Det påverkar aldrig personens testresultat, pris, tillgång till rapporten eller möjlighet att köpa.

Aggregerade teststeg och aggregerad försäljning räcker för frågor om volym. Konvertering med samma nämnare kräver en tillfällig koppling mellan mätstegen och den verifierade betalningen. Begränsa kopplingen till de mätetal och produkter som har godkänts. Om den nyttan kan nås med de befintliga aggregaten ska de användas.

## Dataflöde och skydd

| Steg | Uppgifter och mottagare | Begränsning |
|---|---|---|
| Val och besök | Separat aktivt val, slumpkod i webbläsaren, tidpunkt, marknad och bred trafikkategori till Relationsvarnings egen statistik | Koden gäller i sju dagar. Direkta landningar på en känslig testsida får okänd källa. Inga annonsklick-ID:n, råa webbadresser eller fingeravtryck. |
| Test och erbjudande | Markering att landning, start, slutförande eller betalvägg observerats. Fast produkt-, pris- och betalväggsversion | Inga svar, poäng, resultat, slutsatser, fritext eller kontouppgifter. Betalväggshändelsen måste vara oberoende av testutfallet. |
| Betalningsmatchning | Kortlivat signerat bevis för checkout och pris. Statistikdatabasen använder kontrollsummor för att stämma av mot den separata betalningsjournalen | Betalning verifieras serverledes även utan tacksida. Betalningsbesked från webbläsaren räcker aldrig. Stripe tar emot sina ordinarie checkoutuppgifter. Statistik-ID:t ska stanna inom Relationsvarnings system. |
| Återkallelse och rapport | Ny insamling upphör vid återkallelse. Aktiva uppgifter och checkoutkopplingar tas bort. Ett spärrvärde hindrar sena anrop från att återöppna koden | Pilotens identifierbara statistikrader gallras inom 17 dagar vid normal drift. Enbart skyddade veckosummor finns i rapporten och gallras efter 180 dagar. Små grupper och kompletterande delgrupper undertrycks. |

Tekniska biträden för den interna mätningen är webbdrift och databasdrift. Bekräfta biträdesavtal, faktisk driftregion, underbiträden och åtkomst från andra länder före beslut. Kontrollera även att loggar, felmeddelanden och säkerhetskopior har dokumenterat skydd och gallring. Google Analytics är ett separat ärende och ska bara få neutrala sidkategorier och breda trafikkällor efter ett eget samtycke.

## Rättslig grund och risk

Kombinationen av en individnära webbläsarkod, ett namngivet AuDHD-test och ett verifierat köp kan göra det möjligt att dra slutsatser om hälsa. Behandla länkningen som potentiellt känslig i såväl den svenska som den norska piloten. Föreslagen grund för en godkänd pilot är samtycke enligt artikel 6.1 a och uttryckligt samtycke enligt artikel 9.2 a där länkningen kan avslöja hälsouppgifter. Ändamålet ska anges i samtycket. Tillfällig läsning och lagring i webbläsaren kräver föregående samtycke för statistik. [Dataskyddsförordningen](https://www.imy.se/verksamhet/dataskydd/det-har-galler-enligt-gdpr/introduktion-till-gdpr/dataskyddsforordningen-i-fulltext/) · [PTS om samtycke](https://pts.se/internet-och-telefoni/kakor-cookies) · [Datatilsynet om förhandssamtycke](https://www.datatilsynet.no/personvern-pa-ulike-omrader/internett-og-apper/bruk-av-informasjonskapsler-og-andre-sporingsteknologier/innledning/)

En konsekvensbedömning enligt artikel 35 bör slutföras eftersom piloten följer beteende systematiskt och länkar två uppgiftsmängder som kan röja hälsouppgifter. Bedöm den kvarstående risken efter kontrollerna nedan. Om den fortfarande är hög krävs förhandssamråd före insamling. [IMY om när konsekvensbedömning krävs](https://www.imy.se/verksamhet/dataskydd/konsekvensbedomning/) · [IMY om förhandssamråd](https://www.imy.se/verksamhet/dataskydd/forhandssamrad/)

| Risk för besökaren | Förebyggande kontroll | Underlag som återstår före start |
|---|---|---|
| Hälsosammanhang kan knytas till ett köp | Separata roller, begränsad journalmatchning i bakgrunden och kort lagring | Läsprov med driftroller. Kontrollera loggar och återställning från säkerhetskopia. |
| Små grupper eller överlappande perioder röjer händelser | Fasta avslutade veckor och kontroll av kompletterande grupper. Inga fria delningar efter många samtidiga mått | Prov med flera pris- och betalväggsversioner. Kontrollera differenser mellan rapporttabeller. |
| Ett otydligt eller återkallat samtycke följs ändå av mätning | Frivilligt uttryckligt val, lika enkel återkallelse, radering av aktiv koppling | Dokumentera samtyckestextens version och rättighetsväg. Prova sena anrop, flera flikar och återkallelse vid tillfälligt nätfel. |
| Data skulle finnas kvar om gallringen stannar | Kort giltighet på webbläsarkoden och schemalagd gallring | Larm på missad gallring, stopp för ny insamling vid längre avbrott och en provad rutin för radering. |
| Uppgifter kan läcka via extern statistik eller loggar | Neutral tillåtelselista och separat samtycke för Google. Känsliga rutter ingår bara i intern, uttryckligen godkänd behandling | Kontrollera verklig nätverkstrafik, destinationsinställningar och frånvaro av testdata hos Google före eventuell extern start. |

**Beslut att dokumentera.** Ange ansvarig och datum, valda produkter och marknader, samtyckesversion, ändamål, gallringstid och bedömd kvarstående risk. Välj mellan fortsatt aggregerad mätning, en tidsavgränsad pilot för en godkänd produkt eller en särskilt bedömd utvidgning. Dokumentera hur den registrerade kan utöva sina rättigheter utan att lämna testsvar. En hälsorelaterad produkt godkänd för en marknad är ett separat beslut från övriga produkter och marknader.

## Sverige och utrullning

Svenska AuDHD kan bli nästa pilotkandidat. Den delar fråge- och rapportgränssnitt med det norska flödet och har två betalningsvägar. Det svenska kontoflödet använder Supabase-funktionen `customer-tests` när direktkonton är aktiva. Produktionsfunktionen bekräftade att checkout för svenska AuDHD är tillgänglig. Kodens alternativa väg använder den svenska AuDHD-checkoutens egna API-rutter. Prioritera en signerad mätkoppling i den direkta servervägen och verifiera varje annan väg som ska ingå. Läs separata svenska utfall i SEK och norska i NOK. Håll prisversion, betalväggsversion, marknad och mätstart åtskilda.

I Stripe Sandbox verifierades två norska testsessioner med syntetiska uppgifter, varav en betalades med Stripes testkort. Avstämningen skapade en post i en isolerad journal. Den betalade sessionen matchades en gång och den obetalda gav ingen konvertering. Ett upprepat prov gav noll nya poster. Appens kundleverans ingick inte i det här provet. När den isolerade testkohorten flyttades fram till rapportens gallringstid försvann testkoderna och den lilla gruppen visades aldrig i rapporten.

Det svenska Stripe-provet använde det direkta kontoflödets checkout med syntetiska uppgifter och ett testpris på 79 SEK. En genomförd betalning matchade det signerade beviset och exakt en journalpost utan registrering från tacksidan. Obetald checkout, förfalskat bevis och en annan webbläsarkod uteslöts. En omkörning gav noll avvikelser. Lokal integration verifierade även produkt-, pris- och valutagränser och de fyra prioriterade måttens underlag. Separata lokala prov verifierade rapportupplåsning och behörighet för 15 produkter med simulerad Stripe. Produktionsflödet förblir avstängt för konverteringsmätning.

I testegendomens realtidsrapport syntes två syntetiska `neutral_visit`. Lokala prov bekräftade separat produktionssamtycke, återkallelse och att testsidor, råa adresser och köp utesluts. En ny GA4-egendom och ett separat webbflöde för startsidan och boköversikten är skapade utan installerad tagg. Förbättrad mätning, Google Signals och detaljerad plats- och enhetsdata är avstängda. Kontoavtalet för databehandling visades som godkänt 22 februari 2026. Kontot har frivilliga delningsalternativ påslagna för modelleringsbidrag, teknisk support och rekommendationer. De gäller hela kontot och har lämnats som de var. Den nya egendomen kräver en egen bekräftelse före skapande av Measurement Protocol-nyckeln. [Produktionsflödet i GA4](https://analytics.google.com/analytics/web/#/a385178400p566513238/admin/streams/table/16455597804) · [Googles villkor för dataöverföringar](https://business.safety.google/adsdatatransfers/) · [Googles kontoinställningar för datadelning](https://support.google.com/analytics/answer/1011397?hl=sv)

| Grupp | Produkter | Första tillåtna steg efter bedömning |
|---|---|---|
| Test om hälsa | AuDHD SE och NO, ADHD, autism, PTSD och ångest | Pröva uttryckligt samtycke och separat produktbeslut. Börja med den checkoutväg som verifierats. |
| Test med personlig eller potentiellt känslig innebörd | HSP, egenskaper kopplade till narcissism, psykisk misshandel, gaslighting, traumabindning, relationsscreening och medberoende | Bedöm vad en start, en betalvägg eller ett köp kan avslöja. Låt enbart befintliga breda aggregat gälla tills en produktspecifik bedömning finns. |
| Övriga personliga tester | IQ, PERSONA, anknytning och kostnadsfria relationstest | Bedöm produktens sammanhang och målgrupp separat. Om ett flöde saknar checkout eller verifierbar matchning har det mätetal för teststeg först. |

Återanvänd samma ordning för varje produkt. Börja med fast produkt-ID, tillåtna steg och valutabundet provpris. Verifiera samtycke, återkallelse, observerad betalvägg oberoende av resultat, betalning utan tacksida, upprepade journalavstämningar och rapportens nämnare i en isolerad miljö. Aktivera en produkt i taget efter beslut och jämför enbart avslutade kohorter. Test utan säker betalningsmatchning visas med saknat konverteringsunderlag.

## Slutsats före pilotstart

30 dagar för svenska AuDHD och personer från 18 år, med separat uttryckligt samtycke enligt GDPR artikel 6.1 a och 9.2 a. Förhandsprovet använder egen åldersförsäkran och sparar varken födelsedatum eller identitet. Det kontrollerar att samtyckesversion krävs, att insamling stänger vid bryttiden och att återkallelse fungerar även efter stängning. Återkallelse vid nätavbrott spärrar ny mätning i webbläsaren medan raderingsbegäran väntar.

En observerad testresa kan fortfarande röja hälsouppgifter. Felaktig åldersförsäkran och obehörig åtkomst är möjliga. Den kvarstående risken kan ännu inte bedömas som under hög för verklig drift. Driftprovet av gallring, loggar, säkerhetskopior och återställning samt bekräftade biträdes- och överföringsvillkor återstår. Användarinformationen ska kompletteras med dessa faktiska driftvillkor innan den visas för verkliga deltagare. Håll insamlingen avstängd tills det är gjort och den personuppgiftsansvarige har fastställt bedömningen. Ett kvarstående högt utfall kräver förhandssamråd. [IMY om förhandssamråd](https://www.imy.se/verksamhet/dataskydd/det-har-galler-enligt-gdpr/forhandssamrad/)
