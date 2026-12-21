# IQ 2.0 – implementation, verifiering och lanseringsstatus

**Historisk rapport:** metodstatus, IQ-spärr och releaseordning nedan har ersatts av det senare godkända modellbeslutet och [slutrapporten för modellversion 2](iq-2-model-v2-release.md). Den nya rapporten anger aktuell implementation, tester och kvarvarande lanseringshinder.

Status den 18 december 2026: den nya kundprodukten finns som en lokalt byggd och testad lanseringskandidat. Den är **inte publicerad eller godkänd för försäljning**. Den gamla IQ-produkten är fortfarande standard på `/iq-test` och `/iq-test/test`. Ingen produktionsdatabas har migrerats, ingen verklig betalning har gjorts och inga kundmejl har skickats i detta arbete.

Den avgörande metodbegränsningen är att det saknas normerings- eller länkningsdata för de 40 nya resonemangsuppgifterna. `calibration.json` har därför `model: null`. Varken en hög råpoäng, en miljöflagga ensam eller manipulerad klientkod kan aktivera IQ-försäljningen. En godtycklig linjär omräkning till IQ har inte lagts in.

## Förhandsvisning och artefakter

Starta den lokala utvecklingsservern på port 3010 om den inte redan körs. Den isolerade byggkonfigurationen använder `.next-iq2`, så befintliga byggartefakter kan ligga kvar separat.

- [Landning](http://127.0.0.1:3010/iq-test/ny)
- [Hela testet](http://127.0.0.1:3010/iq-test/ny/test)
- [Metod, forskning och interaktivt exempel](http://127.0.0.1:3010/iq-test/fordjupning)
- [Tre fiktiva rapporter](http://127.0.0.1:3010/iq-test/ny/exempel)
- [Frågegranskning med facit, endast utvecklingsläge](http://127.0.0.1:3010/iq-test/ny/granskning)
- [Exempel-PDF](../output/iq2/exempel-1.pdf), [kvadratiskt kort](../output/iq2/signatur-kvadrat.png), [stående kort](../output/iq2/signatur-staende.png), [Open Graph-bild](../output/iq2/open-graph.png)
- Skärmbilder: [desktop](../output/iq2/landning-desktop.jpg) och [mobil](../output/iq2/landning-mobil.jpg).
- [Individuell granskning av alla 48 frågor](iq-2-question-review.md)

PDF-filer och delningskort i `output/iq2` använder uttryckligen fiktiva exempeldata. De är inte normeringsunderlag eller personliga testresultat. Byggloggen sparas i `output/iq2/build.log`; HTTP-provets resultat i `output/iq2/http-test.log`.

## Byggd kundprodukt

Landningssidan använder grafit, kobolt och pärlvitt med egen geometrisk SVG-grafik. Startknappen, 48 uppgifter, sex områden, tidsram och framtida engångspris 79 kr framgår. En hexagon återkommer i landning, rapport och delningskort. Förhandsversionen anger att köp är stängda.

Testmotorn visar en uppgift åt gången i ordningen abstrakt, spatialt, numeriskt, arbetsminne, verbalt och logiskt. Val får visuell bekräftelse och sparas före automatisk progression. Minnesuppgifter kräver aktiv Start och separat bekräftelse av återgivningen. Ingen återgång eller återspelning erbjuds. Sidans övergripande navigation och sidfot döljs i testflödet.

Timern utgår från en oföränderlig serverdeadline på 35 minuter. Varning vid högst tio minuter, röd fas under fem minuter och pulserande slutminut. Omladdning och nätverksavbrott pausar inte tiden. Vid timeout avslutas försöket och återstående uppgifter markeras obesvarade. Dubbelklick och upprepade nätverksanrop kan inte skriva över redan sparade svar. Ett osänt svar hålls lokalt knutet till försöks-ID och skickas igen vid återanslutning.

Gratisresultatet visar genomförande och en regelbaserad observation om profilen. Det innehåller inte IQ, percentil, råpoäng, delpoäng eller den privata radarns data. Betalväggens hexagon är en uttryckligt märkt illustration. För få besvarade resonemangsuppgifter blockerar också köp.

Premiumrapporten har IQ/percentil när en godkänd modell finns, normalfördelningskurva, sexdimensionell radar, antal rätt/besvarade, träffsäkerhet, relativa styrkor och svagheter, svårighetsprofil, fyra arbetsminnestyper och deterministisk sammanfattning. Rapporter och PDF bygger på samma rapportobjekt. Inga externa AI-anrop används för rapporttext.

PDF-exporten ger fem formgivna sidor. Tre delningskort finns i 1080 × 1080 och 1080 × 1920: Mitt IQ, Min kognitiva signatur och Mina kognitiva styrkor. De skapas lokalt som PNG, kan förhandsvisas och laddas ned. Web Share används där webbläsaren kan dela filer. Kort saknar namn, e-post, användar-ID och privata rapportlänkar. Stående kort har extra marginaler upptill och nedtill för plattformarnas överlägg.

## Återanvänd infrastruktur och viktigaste filer

| Del | Återanvändning och IQ-specifik ändring |
|---|---|
| Stripe och betalningskontroll | Befintlig `testAccounts/payment.server.ts`, produktkonfiguration, verifierare, journal och signerad webhook. Ny `iq2/commerce.server.ts` bygger checkout från serverns färdiga försök. |
| Lagring och åtkomst | Befintlig EU-kontodatabas, kryptering, gästköp, browser-secret, återbetalningskontroll, kontosparande och Mina sidor. Ny rapportgren i `service.server.ts` öppnar fryst IQ 2.0-payload. |
| E-post | Befintlig Resend-konfiguration och engångslänkarnas återställningsflöde. `iq2/receipt.server.ts` tillför beständigt tillstånd för säkra återförsök av exakt detta köp. Den generella återställningsmodulen har inte byggts om. |
| PDF | Befintliga jsPDF- och text/font-hjälpare från NPF-rapporternas `pdfCanvas`; IQ har egen layout, färgpalett och diagram. |
| Statistik | Befintliga `testEvents`, GA4/konverteringsflöden, betalningsjournal och Kontrollcenter. Ingen ny stor statistikpanel. |
| SEO | Befintlig huvud-URL, metadata, canonical, sitemap-konfiguration och interna länkar. Primärsidan väljer ny produkt först när lanseringsvillkoren är uppfyllda. |

Den nya modulen ligger i `app/iq-test/iq2/`: `bank.server.ts`, `geometry.ts`, `Visual.tsx`, `Memory.tsx`, `Engine.tsx`, `session.ts`, `engine.server.ts`, `storage.server.ts`, `scoring.server.ts`, `statistics.ts`, `calibration.json`, `Report.tsx`, `Charts.tsx`, `exports.ts`, `Share.tsx`, `Landing.tsx` och `iq2.module.css`.

HTTP-gränserna finns i `app/api/iq2/`. Förhandsvyer ligger i `app/iq-test/ny/`, metodsidan i `app/iq-test/fordjupning/` och OG-bilden i `app/iq-test/og/`. `ReleaseBoundary.tsx` bevarar äldre betalningsreturer. Kontoportalens `ReportView` känner igen IQ 2.0; den gamla IQ-rapporten räknas inte om med nya frågor.

Migrationen `migrations/20261217_iq2_sessions.sql` tillför krypterade testsessioner och e-postens leveranstillstånd med RLS och återkallade klientbehörigheter. Den har provats i isolerad PGlite/PostgreSQL men inte applicerats i produktion. Befintlig rensning har kompletterats för IQ-sessioner när lagringsflaggan är aktiv; leveranstillstånd tas bort genom FK-kaskad när köpets försöksrad tas bort.

## Frågebank, poäng och metod

Banken innehåller exakt åtta uppgifter i varje område. De avsedda fem svårighetsnivåerna fördelas 1/2/2/2/1 per område. Frågorna innehåller ID, version, område, typ, svårighetsnivå, renderingsdata, alternativ, facit, förklaring, vikt och plats för framtida kalibrering. Alla vikter är 1 och individuell kalibrering är null. Frågor, grafik, svarshantering och rapport är separerade.

Korrekt svar ger en poäng. Felaktiga och obesvarade ger noll men registreras separat; störda minnesmoment skiljs från båda. Resonemangsråpoängen omfattar 40 uppgifter. De åtta arbetsminnesuppgifterna redovisas separat och påverkar inte ett framtida IQ-estimat i denna modellversion. Svarstid ger ingen bonus.

För ett IQ-estimat krävs minst 32 besvarade resonemangsuppgifter och minst fyra i vart och ett av de fem resonemangsområdena. Det är en konservativ produktregel för ofullständiga försök, inte ett empiriskt validerat precisionströskelvärde. Relativa styrkor/svagheter jämför endast fullt genomförda områden; skillnader under två rätt ger ingen utpekad styrka eller svaghet. Delpoängen är inte jämförbara normpoäng och rapporten begränsar slutsatserna till de aktuella uppgifterna.

Ingen verklig IQ-omräkning är aktiverad. Den förberedda modellstrukturen kräver en versionsbunden monoton tabell med 41 heltalsvärden, dokumenterat underlag och granskare. Tillåtet presentationsintervall är 70–145. Strukturkontrollen är en teknisk spärr; den kan inte i sig avgöra om evidensen är tillräcklig. En sakkunnig metodgranskning måste föregå en framtida modelländring och lanseringsbeslut.

När en godkänd modell finns beräknas percentilen som `100 × Φ((IQ − 100) / 15)`, avrundad till en decimal. Kontroller: IQ 100 → 50,0; 115 → 84,1; 118 → 88,5. Detta är en modellpercentil och ska inte beskrivas som en empiriskt verifierad befolkningsplacering. De tre exempelrapporterna använder illustrativa IQ-värden 118, 100 och 112, uttryckligen märkta som fiktiva.

Metodsidan länkar forskning om ICAR, mental rotation och arbetsminne och skiljer stöd för frågeformaten från validering av den egna banken. Ingen normgrupp, reliabilitet, validitetskoefficient eller säkerhetsmarginal har hittats på. En uppgift som ser avancerad ut är inte automatiskt svår i en högpresterande population.

## Betalning, e-post och Mina sidor

Checkout läser endast serverns sparade svar. Pris måste vara aktivt, engångspris, 7 900 öre, SEK och kopplat till produkten `iq_test`; befintlig betalningsinfrastruktur kräver live-konfiguration vid verklig lansering. Klientangivna poäng eller betalningsstatus accepteras inte. Köpmetadata innehåller produkt, flöde och fråge-/rapportversion.

Ett checkout-försök reserveras atomiskt. Samtidiga anrop använder samma Stripe-idempotensnyckel. Öppen checkout återanvänds; en ny skapas först efter att Stripe bekräftat att den gamla gått ut. Rapporten krypteras och fryses vid köpet. Åtkomst kontrollerar betalning, produkt, rapportversion, browser-secret eller kontoägarskap, radering samt återbetalning/tvist enligt befintlig verifierare.

Webhooken indexerar det verifierade köpet för återställning, registrerar betalningen i befintlig journal och skickar sedan kvittomejlet för exakt samma försöks-ID. Vid osäker leverans behålls samma krypterade token, meddelande och leverantörens idempotensnyckel för återförsök. Lyckad leverans markeras och tokenchiffret rensas. Rapportlänken är en engångslänk med 15 minuters giltighet, eller kontoportalens specifika rapportlänk om rapporten redan sparats på konto. Befintlig begäran om ny länk används efter utgången giltighetstid inom rapportens retentionstid.

Status: integrationerna och behörighetsgränserna är testade med isolerad databas och simulerade externa leverantörer. **Ett riktigt Stripe-testköp genom Checkout, verkligt webhook-anrop i driftsmiljön, leverans till inkorg och öppning från mejl på en andra enhet återstår.** Därför ska formuleringen ”leverans verifierad i produktion” inte användas. Den lokala provningen har inte växlat eller skrivit ut verkliga nycklar.

## Genomförd verifiering

| Prov | Resultat och faktisk omfattning |
|---|---|
| `iq2.test.cjs` | Godkänt: 48 frågor, nivåfördelning, 24 rotationer, kubnät, bitmaskregler, omräknad aritmetik, uttömmande logik, unika alternativ, nio prestationsprofiler, reproducerbar rapport, privat teaser, timergränser, timeout, dubbelanrop, minnesstart och 3 PDF/18 SVG. |
| `http.test.cjs` | Godkänt: hela 48-frågorsresan över HTTP med ordinarie minnesväntetider, omladdning, samtidiga dubbelanrop, ursprungskontroll, begränsad begäranstorlek, försöksbindning och stängd försäljning. |
| `commerce.test.cjs` | Godkänt: isolerad PGlite med riktiga migrationer och kryptering; pris/valuta/produkt, samtidiga checkout-anrop, fryst rapport, utgången checkout, leveransåterförsök, exakt engångslänk, gäst-/kontoägarskap, återbetalning, radering, RLS och kaskadrensning. Stripe och Resend är simulerade. |
| `webhook.test.cjs` | Godkänt: syntetiskt signerad Stripe-webhook, verifiering före journal/mejl, en journalpost vid återförsök, rätt rapport-ID, återförsök vid leveransfel och ingen överlämning till gammalt IQ-flöde. |
| Grafikskript | Godkänt: granskningsplattor för 16 grafiska frågor, inga rasterdubletter bland alternativen och inga flaggade dolda kuber. |
| Befintlig betalnings-/återställningssvit | Godkänt: `payment.test.cjs`, `guestRecovery.test.cjs`, `guestRecovery-http.test.cjs`, `direct-webhook.test.cjs`, `stripeWebhook.server.test.cjs`, gammal IQ-modell samt `stage7-flow.test.cjs` med dess avsedda kontoflaggor. |
| Typkontroll och lint | Godkänt: `tsc --noEmit -p tsconfig.iq2.json` och ESLint för den nya IQ-modulen, routes och berörda integrationsfiler. Inte ett påstående att hela arbetsytans orelaterade ändringar har lintgranskats. |
| Kund-edge-paket | Godkänt: `npm run build:customer-edge`, 130 kanoniska moduler genererade utan ändring av applikationskällorna. Ingen deploy. |
| Produktionsbygge | Godkänt lokalt med `npx next build --webpack` och isolerad IQ-konfiguration. Befintlig juridisk byggspärr kräver uppgifter för andra produkter; syntetiska värden användes endast i byggprocessen. Ingen permanent konfiguration eller juridisk sida ändrades. |
| Lokalt produktionsläge | Godkänt: `production.test.cjs` mot `next start` på loopback med launch/preview/storage avstängda. Gamla IQ-sidan finns kvar; preview, facitvy, API och lokal återställning är stängda; checkout är spärrad. OG ger en 1200 × 630 PNG. Den tillfälliga produktionsservern stoppades efter provet. |
| Klientpaket | Inga utvalda privata frågebanksmarkörer påträffades i byggda JavaScript-klientfiler. HTTP-proven kontrollerar dessutom att aktuella svar inte innehåller facit, kommande minnessekvenser eller betald rapportdata. Detta är riktade kontroller, inte en full extern säkerhetsrevision. |

Tre äldre kontoportaltester är fortfarande röda i den delade arbetsytan: `stage7-parity.test.cjs` förväntar två argument där befintlig spårning nu använder tre; `stage7-client.test.cjs` saknar `createContext` i sin React-mock; `stage7-http-ui.test.cjs` förväntar en äldre rubrik. Dessa prov har körts och får inte räknas som godkända. Den gamla IQ-testsidans och IQ-modellens källor har inte ändrats i detta arbete. Avvikelserna ska bedömas separat innan en gemensam release av arbetsytan.

## Visuell och praktisk granskning

En fullständig 48-frågorsresa genomfördes i en riktig Chromium-webbläsare med mobilbredd, inklusive samtliga åtta minnessekvenser, inmatningar och betalvägg. Omladdning vid betalväggen bevarade avslutat försök. Ett nytt försök kunde startas. Omladdning mitt i en minnesvisning gav avbrottsmeddelande och ingen återspelning.

Landning, test, rapport, metod och granskningsvy kontrollerades vid exakt 320, 360, 375, 390, 430, 768, 1024 och 1440 CSS-pixlar. Ingen horisontell överströmning uppmättes. Rapportens IQ/kurva ändrades till en kolumn på små skärmar. Alla grafiska frågeplattor och samtliga fem sidor i den senaste exempel-PDF:en granskades visuellt. Svenska tecken, diagram, radbrytningar och sidkanter fungerade. PDF och PNG laddades ned via verkliga webbläsarknappar på desktop- och mobilbredder. Alla tre exempelrapporterna visade sina avsedda fiktiva IQ/percentilvärden.

Upptäckta fel som åtgärdats omfattar dubbla eller dolda spatiala former, otillräcklig marginal i kvadratiska delningskort, småskärmslayout i rapporten, SVG-hydreringsskillnader från flyttalsavrundning, Open Graph-renderingens flexkrav, CSS-modulens produktionskompilering och lokal återställning med strikt referrer-policy. Startknappen kontrollerades även mot skärmens nederkant: efter en höjdanpassning ligger hela knappen synlig vid 1280 × 720 och 390 × 844. Den korrigerade OG-routen har öppnats och bilden granskats i webbläsaren. Det uppdaterade stående PNG-kortet laddades ned via samma kundknapp.

Återstående provning: fysisk iPhone/Android, native Web Share, skärmläsare, en full faktisk 35-minuterssession och framtvingat nätverksavbrott i webbläsaren. Timergränser och server-timeout har testats programmässigt; det är inte detsamma som ett 35-minuters praktiskt tidstest. Ingen prestandapoäng från Lighthouse eller mätning av faktisk skärmexponering rapporteras som genomförd.

## SEO, statistik och integritet

Den primära URL:en bevaras. Ny title, beskrivning, OG-bild och serverrenderat huvudinnehåll aktiveras med den nya produkten. Metodsidan blir indexerbar och tas med i sitemap först vid lansering. `/ny`-vyerna är noindex med canonical till primärsidan och stängda i produktion om preview inte uttryckligen är aktiverat. Granskningsvyn och den lokala återställningsrouten är alltid stängda i produktion. Privat test-/rapportåtkomst använder noindex och cachebegränsning. Inga genererade publika sitemaps har skrivits över av IQ-slutkontrollen.

IQ-relaterad text och internlänkar på startsidan, metodiksidan och sidan om exekutiva funktioner växlar tillsammans med lanseringen så att gamla löften om antal frågor eller gratis IQ inte följer med till IQ 2.0. Djupare innehåll har flyttats till fördjupningen; inget internationellt SEO-projekt har genomförts.

Befintliga händelser för landning, start, progression, slutfört test, betalvägg och checkout återanvänds. Verifierade köp går till befintlig betalningsjournal och kommersiell statistik. Inga individuella IQ-värden, råsvar eller minnessekvenser skickas i analysanropen. Live-GA4, Kontrollcenters datainflöde och leverantörernas produktionskonfiguration har inte slutverifierats som del av de isolerade proven.

Produktionssessioner krypteras och har sju dagars giltighet. Den lokala utvecklingslagringen är begränsad till loopback och kan inte användas i produktion. Råsvaret finns serverbaserat i testsessionen; den köpta rapportens frysta payload innehåller rapporten och ett tomt svarsfält. Konstruktionen är inte ett övervakat examinationstillfälle: en tekniskt kunnig användare kan inspektera den minnessekvens som måste skickas till den egna webbläsaren för uppspelning. Resultatet ska inte säljas som ett fuskresistent intyg.

## Release och återställning

Följ projektets befintliga godkännandeflöde för publicering. Inget i den lokala implementationen utgör ett publiceringsgodkännande.

1. Samla relevant deltagarunderlag, granska frågor/distraktorer och tak-/golveffekter, reliabilitet, språk-/enhetseffekter och modellens generaliserbarhet. Dokumentera försvarbar IQ-länkning eller normering. Lägg först därefter in en sakkunnigt granskad versionsbunden modell.
2. Fastställ slutlig frågeversion efter empirisk granskning. Vid ändrade frågor eller modell ska versioner uppdateras; tidigare köpta rapporter ska förbli frysta.
3. Applicera IQ-migrationen i avsedd EU-databas genom befintlig releaseprocess. Kontrollera roller, kryptering, radering, retention och schemalagd rensning. Aktivera lagring med `IQ2_STORAGE_ENABLED` först när detta är klart.
4. Genomför ett verkligt end-to-end-prov i testmiljö med rätt IQ-pris 79 SEK, Checkout, signerad webhook, journal, kvittomejl, gästlänk, konto/Mina sidor, PDF, avbrutet köp och återbetalning. Använd separata testuppgifter i godkänd hemlighetshanterare; kopiera inte produktionshemligheter till dokument eller kommandon.
5. Slutför återstående enhets-/tillgänglighetsprov och bedöm de tre äldre röda testerna. Kontrollera livekonfiguration och spårning utan att återge hemligheter.
6. Efter godkänd release: bygg med modell och avsedd konfiguration, låt normal release skapa sitemap, aktivera `IQ2_LAUNCH_APPROVED=true` och följ köp/leveransfel. Flaggan ensam kan inte öppna produkten med nuvarande null-modell. `IQ2_PREVIEW_ENABLED` är endast för kontrollerad förhandsvisning och öppnar inte köp.

Vid problem: sätt `IQ2_LAUNCH_APPROVED=false` och gör den ombyggnad/omdriftsättning som plattformen kräver. Då återgår primärsidan till gamla IQ-produkten och nya IQ 2.0-köp stoppas. **Behåll** IQ 2.0:s rapportläsare, betalningsverifiering, kvittohantering och databastabeller så att redan genomförda köp kan levereras och öppnas. Återställ inte genom att radera kunddata eller räkna om gamla resultat. Sätt previewflaggan false om även förhandsvyn ska stängas.

Arbetet är sparat i arbetsytan. Ingen commit, push eller deploy har gjorts. Arbetsytan innehåller även andra pågående ändringar; en release måste välja och granska avsedda filer, inte samla allt osorterat.
