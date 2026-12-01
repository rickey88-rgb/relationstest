# Kontrollcenter, produktionskontroll och mätplan

## Produktion den 30 november 2026

- Integritetsversionen tog bort Google-attribution i checkout och Stripe-webhooken. Den gamla leveranskön avslutades och Google-identifierarna rensades. Kontrollen verifierade att journal och äldre betalda poster var oförändrade.
- Kontrollcentrets dags-, produkt- och valutagrupper samt ekonomiska justeringar stämdes av mot den verifierade Stripe-journalen. Försäljningssiffror och annonskostnader redovisas i interna underlag.
- Rapportrollen autentiserades mot produktion med verifierat TLS-certifikat och lästransaktion. Den läste rapportvyerna och nekades åtkomst till råjournal och kundkonton. Publikt API nekade utloggat anrop och förfalskat token med 401. Den tillåtna identiteten matchar det bekräftade Supabase-kontot för projektoperatören. Rapportåtkomst med en aktiv administratörssession provas i den ordinarie inloggningen.
- Google Tag Manager version 4 lade till exakt `checkout.stripe.com` och lämnade `buy.stripe.com` kvar. Taggen laddas för närvarande inte på sajten. Regeln påverkar nya hänvisningar när en Google-tagg används.

## Vilken statistik pausen påverkar

| Tidigare källa | Ny datalucka från pausen | Tillgängligt alternativ |
|---|---|---|
| GA4:s automatiska händelser | Användare, sessioner, nya/återkommande besökare, sidvisningar, landningssidor, engagemangstid, enheter, geografi, referenser, kanaler och kampanjer för nya besök | Search Console visar sökvisningar och klick. Det är ett eget underlag med annan definition. Förstapartsförslaget ersätter utvalda sidvisningar. |
| GA4:s förbättrade mätning | Scrollningar, utgående klick, intern sökning, videohändelser, nedladdningar och formuläraktivitet där sådana händelser förekom | Återinför endast separat godkända mått med fasta händelser om ett dokumenterat behov finns. |
| GA4:s anpassade händelser | Teststart, teststeg, testslut, analys-, resultat- och betalväggsvyer. Bokvisningar, bokklick, Veckans bok, korsförsäljning, verktygsanvändning, delning, export och nyhetsbrevshändelser | Förstapartsförslaget räknar generella steg för test och bok. De övriga serierna förblir pausade. |
| GA4 och Google Ads | Händelser som `begin_checkout`, `purchase` och `audhd_verified_purchase`, köpanknutna produkt- och valutadimensioner och nya signaler till den gamla importerade köpåtgärden | Stripe-journalen ger verifierad försäljning och återbetalningar. Annonskontot har egna aggregerade exponeringar, klick, kostnader och CPC. |

Historiska Google-rapporter finns kvar. Tidigare köphändelser är ofullständiga och kan avvika från Stripe. Lägg ett tidsbrott vid publiceringen när perioder jämförs. Inventera historiska testrelaterade fält och eventuella tidigare mottagare inför ansvarigs incidentbedömning.

## Separat GA4 och Google Ads

Google skiljer på Google-taggens destinationer och egendomens Google Ads-länk. För ett separat statistikprov krävs en ny Analytics-egendom eller verifierad fristående GA4-destination, utan Ads-länk och med förbättrad mätning, användartillhandahållen data, annonsanpassning och Google Signals avstängda. Dess opt-in måste beskriva just Googles behandling. Förstapartssamtycket i den här ändringen kan aldrig aktivera en Google-tagg.

En neutral händelse kan fortfarande avslöja sammanhang via sidans domän, sökväg, URL, hänvisning, automatisk webbläsarmätning, kampanjparameter eller någon destinationslänk. Börja ett eventuellt Google-prov utanför test- och produktflödena, med isolerad testegendom och syntetiska uppgifter. Verifiera faktiska nätverksanrop och destinationsrapporter före samtycke, efter godkännande, på väg till ett test, efter avslag och vid återkallelse. Produktionsvalet för GA4 förblir tomt tills det provet uppfyller dataminimeringen.

[Googles taggdestinationer](https://support.google.com/google-ads/answer/12329709) · [GA4:s Ads-länk och datautbyte](https://support.google.com/analytics/answer/9379420) · [PTS om statistik och samtycke](https://www.pts.se/internet-och-telefoni/kakor-cookies/) · [Datatilsynet om norsk förhandssamtycke](https://www.datatilsynet.no/personvern-pa-ulike-omrader/internett-og-apper/bruk-av-informasjonskapsler-og-andre-sporingsteknologier/innledning/)

## Norska kampanjen

Använd kampanjens rapporterade kostnad och verifierad försäljning för samma norska datumintervall. Dagens siffror kan vara ofullständiga på grund av rapport- och avstämningsfördröjning. Historisk kanal för betalningar anges som okänd.

1. Hämta enbart aggregerat kampanj-ID, datum, kontovaluta, klick och kostnad från Google Ads. Lägg motsvarande dagsförsäljning och återbetalningar för de norska produkterna bredvid, med den officiella journalens avstämningsfördröjning markerad. Visa valutor separat. Ange daglig källa och kurs om beloppen behöver räknas om.
2. Jämför annonserade perioder med i förväg valda jämförbara kontrollperioder eller marknadssegment. Matcha veckodagar och säsong och ta hänsyn till ändrade priser, organiska källor och kampanjens inkörning. Små urval redovisas som otillräckligt underlag.
3. Vid tillräcklig volym räknas inkrementell ROAS som uppskattad extra försäljning efter återbetalningar delat med annonskostnad, i gemensam verifierad valuta. Lönsamhet använder dessutom moms i tillämpliga fall, faktiskt verifierade avgifter och övriga relevanta kostnader. Vid okänd kanal eller svag jämförelse visas marknadsintäkt och kostnad separat. Samtliga norska köp får aldrig automatiskt tillskrivas Google Ads.

Ingen överföring av kund-ID, klick-ID, testsvar, konverteringar eller köphistorik ingår. Undvik Enhanced Conversions, remarketing och kundlistor för den hälsorelaterade kampanjen. [Googles policy för känsliga hälsokategorier](https://support.google.com/adspolicy/answer/16701855) · [Googles policy för kunddata](https://support.google.com/adspolicy/answer/7475709) · [Google Ads kostnadsrapporter](https://support.google.com/google-ads/answer/9237921)

## Förstapartsmätning för granskning

- Aktiveras bara av `NEXT_PUBLIC_RV_FIRST_PARTY_ANALYTICS=1` och en separat skrivanslutning. Kräver ett nytt aktivt val och stöder avslag och återkallelse. Google-taggen blir otillgänglig när förstapartsläget är aktivt.
- Samma webbplats tar emot en fast händelsetyp och marknad via anrop utan kakor eller hänvisningsadress. Databasen tar endast emot antalsökningar per svensk dag. Ingen tabell för enskilda interaktioner, diagnoser, besökare, sessioner eller enskilda betalningar införs.
- Rapporten visar avslutade veckor med minst tio händelser per cell. Tröskeln gäller räknade händelser och säger inget om antalet personer. Start och slutförande kräver samma aktiva testomgång i samma flik. Om en person laddar om, byter enhet, avstår från samtycke eller blockerar anrop kan stegen saknas. Checkout betyder påbörjad övergång. Verifierade köp ligger kvar i betalningsjournalen.
- Det isolerade webbläsarprovet skickade ett samtyckt anrop till den faktiska statistikroutern. HTTP 204 och exakt en aggregerad rad bekräftades i PostgreSQL. Browserns testkaka och hänvisningsadress saknades på anropet. Integrationstestet kontrollerade bland annat nytt samtycke, återkallelse, avvisning av okända fält och köp, separata databasroller samt undertryckning av små veckogrupper.
- Driftsättningsgrind för den nya databehandlingen: verifiera ny tillåtelselista, klientens faktiska trafik och återkallelse i en skyddad miljö. Kontrollera befintlig begränsning av missbruk för publika anrop och övervaka ovanliga aggregat. Tillämpa endast `202611300004_controlcenter_first_party_counts.sql` när insamlingen godkänns och ge skrivarens anslutning tillgång endast till funktionen för antalsökning. Sätt eventuellt `RV_FIRST_PARTY_DATABASE_CA` för certifikatverifiering. Rensa äldre aggregat manuellt om insamlingen läggs ned och den automatiska rensningen vid nya händelser upphör.

## Landningssidor, mätpopulation och testtratt

- En flik räknas vid första uppmätta sidvisningen och efter minst 30 minuters mätinaktivitet. Källan tilldelas bara om första sidan kan verifieras i dokumentet och tillhör Svenska startsidan, Norska startsidan eller Boköversikten. Okända landningar får alltid okänd källa. Stripe-returer räknas aldrig som hänvisningar. Kategorierna bygger på godkända kampanjmarkörer eller breda referenskällor. Rå URL, referrer, kampanjnamn, sökord och klick-ID skickas aldrig.
- En registrerad teststart får en slumpmässig kod som stannar i flikens minne. Samma kod får avancera till slutförd och checkout en gång vardera. SQL låser övergången och använder startens svenska datum för nämnare och täljare. Kodens hash upphör att gälla efter två timmar. Det befintliga PostgreSQL-jobbets rensning körs var 15:e minut. Tabellen saknar produkt, konto, annonskälla och Stripe-ID. Rapporter visar endast större grupper per marknad och avslutad startvecka. Vissa kompletterande delgrupper undertrycks också.
- Mättalen avser samtyckta och registrerade försök. Växling mellan flikar, omladdning, återkallat samtycke, nätfel och tvåtimmarsfönstret kan göra att fortsättning saknas. Flikar med en tidigare samtyckesversion behöver laddas om och få ett aktuellt val. Därför betyder skillnaden ”ingen uppmätt slutföring”, och en checkout är en uppmätt övergång efter slutfört test. Stripe-journalen redovisar faktiska betalningar i en egen serie.
- Ingen testprodukt har godkänts för uppdelning i den här mätningen. Intäkt per källa redovisas först när en framtida betalningsintegration kan verifiera både utförd betalning och en tillåten, separat attribution. Utan den kopplingen redovisas endast okänd intäktskälla.
- Norgespanelen läser dagsrader från en verifierad Google Ads-export. Dagsraderna finns i den privata databasen. Exportera kampanjtabellen som svensk CSV med segmentet Tid → Dag och kör `scripts/prepare-controlcenter-norway-ads.ps1` med filens sökväg för att generera den avgränsade SQL-importen. Samma datum kan importeras igen. Jämförelsesiffran från Stripe omfattar de norska produkterna på de importerade dagarna, från alla trafikkällor. Valutorna hålls isär. Kampanjattribuerad intäkt och ROAS visas som okända.
