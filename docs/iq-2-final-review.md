# IQ 2.0 – avslutande QA-iteration

## Förhandsversion

[Öppna den uppdaterade, skyddade förhandsversionen](https://relationstest-ozluc7zl7-rickey88-rgbs-projects.vercel.app/iq-test/ny) på mobil eller desktop. Logga in med det befintliga Vercel-kontot. Den verifierade deploymenten är `READY` i Preview. Oautentiserade besök omdirigeras till inloggning, med `noindex`. Produktionsdeploymenten har samma ID som före arbetet.

Alla fyra ändringsområden har genomförts. Den avslutande förhandsversionen har genomgått fullständiga funktionella prov. Den faktiska hastigheten har förbättrats, men 150–250 ms har ännu inte uppnåtts med den isolerade Blob-lagringen. Prestandakravet behöver bedömas separat innan lansering.

## 1. Timeout och säker hantering av arbetsminne

Den tidigare klienten använde `AbortSignal.timeout(12000)` och visade det ursprungliga JavaScript-undantagets text. Det förklarar hur meddelandet ”signal timed out” kunde visas när en begäran inte blev klar i tid. Svarssparningen blockerade övergången medan Blob-lagringen listade revisioner, hämtade den senaste revisionen och skrev nästa revision. Den tidigare historiken innehåller 249 API-begäranden, varav 240 med HTTP 200, en med 403 och åtta med 409. Ingen registrerad 5xx eller specifik lagringsavvikelse kunde knytas säkert till den manuella timeouten. Den exakta underliggande nätverks- eller lagringsorsaken för det enskilda försöket är därför obekräftad.

Följande ändringar gäller klientens nätverks- och minneshantering.

- Transportfel, avbrutna begäranden och serversvar blir begripliga svenska meddelanden. Ett sparfel visar att valet finns kvar, hur det kan skickas igen och att testtiden fortsätter.
- En logisk svarsbegäran får ett förnyat försök vid tillfälliga fel. Samma försöks-ID, uppgifts-ID, index, värde och avbrottsstatus bevaras. En fortsatt otillgänglig anslutning leder till återanslutningsknappen. När nätverket återkommer kan begäran skickas igen automatiskt.
- Klienten tömmer det väntande svaret först efter serverns progressionsbekräftelse eller ett avslutat försök. Den lokala återställningen får aldrig skriva över ett redan registrerat svar.
- Ett avslutat minnesmoment lagrar användarens inmatning i webbläsarens sessionslagring. Vid omladdning före bekräftelse kan inmatningen återställas i svarsläget. Minnessekvensen sparas aldrig där och spelas aldrig upp igen.
- Om begäran att starta minnesvisningen misslyckas kontrolleras serverns startstatus. Utan en bekräftad start kan användaren försöka starta igen. En påbörjad men osäkert levererad exponering behandlas enligt den befintliga regeln för avbrutna minnesmoment. Samtidiga starttryck blockeras.
- Under aktiv visning uppdateras endast den ruta eller siffra som faktiskt ändrar visningsläge. Exponeringstiden, tomrumsintervallet och avbrottskriteriet är bevarade.
- Svenska feltexter och återanslutningsknapp ligger i ett flöde med separata ytor. Vid 1280 × 720, 375 × 667 och 320 × 568 var avståndet mellan text och knapp 12 px och mellan befintliga minneskontroller och felrutan också 12 px. Knappen var cirka 50 px hög och helt inom innehållsbredden. Extra scroll vid fel tillåter full läsbarhet.

Fråga 30 (`memory-5`) är specifikt kontrollerad i den slutliga Vercel-versionen. En sjusiffrig inmatning återställdes efter omladdning och kunde därefter bekräftas. Det separata HTTP-provet simulerade dessutom att Blob redan registrerat svaret, men browsern inte fått serverns bekräftelse och hade en gammal revisionscookie. Omsändningen med samma svar gav precis nästa frågeindex, med ursprunglig deadline och utan dubbelregistrering. Försöket slutfördes med 48 rätt.

## 2. Frågeövergångar och uppmätt flaskhals

### Vald teknisk lösning

Den tidigare vägen med tre lagringsanrop per svar har ersatts med en normal väg med ett atomiskt lagringsanrop. Servern skickar en komprimerad och autentiserat krypterad sessionsöversikt i en separat HttpOnly-cookie. Den är bunden till det befintliga försökets hemlighet och innehåller en revisionsidentifierare. Cookies har befintlig livslängd, skyddad transport i HTTPS och samma webbplats som testet.

I Preview skapas nästa krypterade Blob-revision villkorligt. Om en revision redan finns, en cookie saknas eller är föråldrad, hämtas den auktoritativa senaste revisionen och samma operation prövas igen. I den kanoniska produktionskoden används ett villkorligt PostgreSQL-`UPDATE` med jämförelse mot den tidigare krypterade radens unika IV. Därmed behövs normalt ett enda databasuppdateringsanrop. Slutlig rapport och kalibreringsarkiv färdigställs fortsatt transaktionellt. Inga nya databasfält eller produktionsmigreringar behövs för denna optimering.

Den alternativa optimistiska övergången utvärderades. Att lämna ut nästa uppgift innan en säker skrivning har bekräftats skulle med den nuvarande Blob-lagringen låta konkurrerande begäranden eller en serverkrasch skapa en osäker svarsordning. Att skicka kommande uppgifter eller ett i förväg tillgängligt dekrypteringsunderlag skulle även kunna bryta testets exponeringsregler. Därför lämnas den nya frågan ut direkt efter den enda auktoritativa skrivningen. SVG-grafiken och huvudkomponenterna är redan inkluderade i klienten. Ingen separat resurs behöver laddas för nästa uppgifts SVG. Tunga, oförändrade frågekomponenter undantas från timerns upprepade renderingar.

Den absoluta deadline bestäms på servern. Mottagningstiden används för svarsmutationer och återstående tid justeras utan att väntan på lagringen ger ett visuellt tidstillägg. Testet behåller den avsiktliga återkopplingen på 150 ms, parallellt med lagringen.

### Mätmetod och resultat

Varje jämförbar webbläsarmätning innehåller 39 vanliga frågeövergångar till nästa uppgift i ett komplett syntetiskt test. Minnesexponering och den slutliga analyssekvensen ingår inte. p95 redovisas med närmaste rang. Det äldre provet använde extern webbläsarautomation och väntade på nästa frågenummer. Slutversionen har dessutom egen QA-instrumentering från klickhanteraren till första visade nya uppgiften (två bildrutor), så automationens väntetid kan särskiljas.

| Mätning | Antal | Median | p95 |
|---|---:|---:|---:|
| Tidigare preview, extern webbläsarmätning | 39 | 1 368 ms | 1 545 ms |
| Optimerad provdeployment, extern mätning | 39 | 841 ms | 965 ms |
| Slutlig preview, extern mätning | 39 | 1 145 ms | 1 262 ms |
| Slutlig preview, klick till målad fråga i klienten | 39 | **748 ms** | **871 ms** |

Extern upptäckt av nästa frågenummer varierade mellan mätkörningarna. Den inbyggda instrumenteringen visar den faktiska upplevelsens tid tydligare, men motsvarande instrumentering saknades i den gamla deploymenten. Den direkta jämförelsen av samma externa metod är därför 1 368 → 1 145 ms, medan den inbyggda slutmätningen är 748 ms.

Den inbyggda mätningen identifierades som en full serverresa i alla 39 vanliga övergångar.

| Del av slutlig övergång | Median | p95 |
|---|---:|---:|
| Begäran och JSON-svar i webbläsaren | 715 ms | 840 ms |
| En villkorlig Blob-skrivning | 654,7 ms | 742,7 ms |
| Från serverbekräftelse till målad uppgift | 30 ms | 36 ms |

Det separata HTTP-provet i slutlig deployment identifierade 45 snabba villkorliga skrivningar och tre medvetet framkallade återfall till den äldre auktoritativa vägen (optimeringscookien utelämnades).

| Serversteg | Äldre väg (3 prov) | Ny väg (45 prov) |
|---|---:|---:|
| Lista revisioner, median | 513,5 ms | 0 ms |
| Läs revision, median | 46,6 ms | 0 ms |
| Skriv revision, median | 635,8 ms | 667,1 ms |
| Total serverhantering, median | 1 195,2 ms | 670,0 ms |
| Total serverhantering, p95 | 1 241,6 ms | 786,3 ms |

Den normala servervägen tar ungefär 44 % mindre tid. Kvarvarande latens ligger framför allt i Blob-skrivningen, trots att både funktion och Blob-store är i Stockholmregionen. Ingen separat extern bildladdning eller långsam rendering är avgörande fördröjning. Den kanoniska produktionsvägens atomiska PostgreSQL-operation har verifierats mot en isolerad PostgreSQL-kompatibel databas. Dess nätverkslatens i den verkliga driftmiljön återstår att mäta. En separat låg-latens-testdatabas skulle behövas för att mäta motsvarande prestanda i en publik HTTPS-QA-miljö med fysisk dataisolering. Ingen ytterligare tredjepartsintegration med nya avtal eller resurser har skapats.

- [Råa webbläsarmätningar](../output/iq2-ux-final/browser-timing.json)
- [Råa tider från slutversionens HTTP-prov](../output/iq2-ux-final/server-timing-final.json)

## 3. Omvänt arbetsminne

På fråga 36 och fråga 46 står nu ”Ange siffrorna i **OMVÄND** ordning.” i alla minnesfaser. Ordet har uppmätt 1,23 gånger den övriga rubrikens storlek (23 % större), fetstil 800 och röd accent `#b2273b`. Övriga delar av instruktionen behåller föregående typografi. Båda frågorna ingår i layout- och funktionstestet.

## 4. Numeriska resonemangsuppgifter

Alla åtta numeriska uppgifter har förstärkt matematisk presentation. Talserier fyller frågekolumnens bredd, numeriska matriser har större siffror och effektivt nyttjade celler, symbolekvationerna får större uttryck och slutrad, och de två numeriska regeluppgifterna får större centrerade matematiska villkor. Positioner, facit och svarsalternativens ursprungliga ordning bevaras.

| Position | Uppgifts-ID | Matematisk text mobil 375 × 667 | Desktop 1280 × 720 |
|---:|---|---:|---:|
| 2 | numeric-1 | 29 px | 57 px |
| 8 | numeric-2 | 29 px | 57 px |
| 13 | numeric-3 | 34 px | 49 px |
| 21 | numeric-4 | 35–38 px | 64–70 px |
| 29 | numeric-5 | 34 px | 49 px |
| 33 | numeric-6 | 35–38 px | 64–70 px |
| 37 | numeric-7 | 24 px | 38 px |
| 44 | numeric-8 | 24 px | 38 px |

På den minsta testade mobilen (320 × 568) gäller storlekar 20–34 px beroende på uppgift. På 1920 × 1080 når de största ekvationerna 76 px. Samtliga numeriska svarsalternativ är fullt synliga i de testade normala frågevyerna.

## 5. Layout och funktionella regressioner

480 frågevyer (48 × 10 viewportar) och 240 extra minnesfaser (8 × 3 × 10 viewportar) har kontrollerats utan praktisk vertikal eller horisontell scrollning, överlapp, klippning eller för små aktiva kontroller. Testade viewportar är 1280 × 720, 1366 × 768, 1440 × 900, 1536 × 864, 1920 × 1080, 320 × 568, 375 × 667, 375 × 600, 390 × 720 och 430 × 800. Högst 0,3 px avrundningsöverskott uppmättes. En initial avvikelse på 320 px rättades och samtliga 48 ordinarie vyer mättes på nytt. Felvyn kontrollerades separat.

| Prov | Resultat |
|---|---|
| Slutlig Vercel Preview via verklig webbläsare | 48/48 uppgifter, samtliga åtta minnesmoment, omladdning under svarsinmatning på fråga 30, timer, progression, analyssekvens och betalvägg. |
| Slutlig Vercel Preview via autentiserat HTTP-prov | 48/48 rätt, samtliga uppgifts-ID:n, oförändrad deadline, återställd fråga 30 efter förlorad bekräftelse, dubblettsvar och omladdning. |
| Konkurrerande skrivningar | Atomisk CAS mot isolerad PostgreSQL samt mockad Blob. Endast en skrivning vinner, en äldre cookie kan inte ändra svaret, manipulerad eller främmande cookie kan inte auktorisera en ny uppgift. |
| Klientens timeout och återanslutning | Simulerat `TimeoutError` efter skrivning, förlorad begäran före skrivning, automatiska omsändningar, nätverksåterkomst, omladdning och dubbelklick. Endast svenska feltexter visas. |
| Resultat och frågebank | Alla 48 uppgifter samt tidigare modell- och rapportregressioner passerade. Exponeringstider, resultatkvalificering, tidsinvarians och frysta rapporter verifierade. |
| Stripe och premiumrapport | Ett nytt testköp på 79 SEK i den slutliga Preview gav den individuella rapporten efter verifierad betalning. Obetald rapport spärrad. Intern QA-upplåsning verifierad i ett separat försök. |
| PDF och e-post | Nedladdad slutlig premiumrapport med fem A4-sidor. Verifierat testkvitto i den isolerade inkorgen. Isolerade lokala handels- och webhookprov med mockad e-postleverantör passerade. |
| Typning och bygg | TypeScript i QA-paketet, riktad ESLint, fristående QA-build och kanonisk Next.js-produktionsbuild passerade. |
| Lokal produktionsspärr | Det befintliga gamla IQ-testet med 40 frågor fungerar. IQ 2.0-test, preview, interna granskningssidor och checkoutspärr verifierades med lanseringsflaggorna avstängda. |

[Slutligt fjärrprov](../output/iq2-ux-final/final-remote-test.log) och [lokalt komplett HTTP-prov](../output/iq2-ux-final/local-http-test.log).

## 6. Versionering och omfattning

Presentation höjs till `iq2-presentation-3`, medan den godkända frågeordningen förblir `iq2-order-2`. Tidigare försök med presentation 1 och 2 kan fortfarande återöppnas enligt sin designversion. Kalibreringsunderlaget kan därmed särskilja de större numeriska elementen, den tydligare minnesinstruktionen och den här iterationens testupplevelse. `iq2-questions-1`, `iq2-exposure-1`, `iq2-balanced-2`, `iq2-theory-1` och `iq2-report-2` fortsätter gälla. Innehåll, modellparametrar, facit och tidigare frysta rapporter bevaras.

Berörda huvudfiler är `Engine.tsx`, `Memory.tsx`, `memory-draft.ts`, `QuestionLayout.tsx`, `testUx.module.css`, `order.ts`, `types.ts`, `presentation.server.ts`, `storage.server.ts`, `snapshot.server.ts` och IQ-API-routen. QA-paketets storage- och attempt-route-adaptrar återanvänder modellen och samma UI. `client-retry.test.cjs`, `snapshot.test.cjs` och fjärrtestet omfattar de nya fel- och säkerhetsscenarierna. Analyssekvens, landningssida, instruktionssida, CTA-effekt, övriga frågors design, betalvägg, pris, rapport, PDF och betalningsintegration behåller föregående utformning. SHA-256-jämförelsen av båda byggda Preview-paketen bekräftade identiska filer för frågebank, teori, parametrar, poängmotor, landningssida, instruktion, betalvägg, rapport, analys, PDF-exporter, grafikpalett, CTA-effekt och QA-betalningsadapter.

## 7. Kontroller före produktionslansering

1. Produktägarens sista manuella granskning av länken ovan på verklig iPhone/Safari och Android/Chrome, särskilt växlande mobilnät, ny minnesinstruktion och numeriska uppgifter. Desktopbaserade viewportar verifierades automatiskt, fysisk enhet har inte använts i denna iteration.
2. Prestandabeslut. Målet 150–250 ms är fortfarande öppet för Preview. Den snabbare produktionstransaktionen behöver en mätning mot en isolerad, verklig databasmiljö eller en godkänd lanseringskontroll med korrekt datalagring innan den kan anses uppfylla prestandamålet.
3. Efter uttryckligt lanseringsgodkännande kontrolleras de avsedda produktionsflaggorna, verklig databasåtkomst och att befintliga schema/migrationer och RLS finns på plats. Produktionsbetalning och e-post måste verifieras med avsedda godkända rutiner. Den här QA-deploymenten skickar inga riktiga kundutskick.
4. Verifiera att nya produktionsförsök märks med `iq2-presentation-3`, att QA-trafik utesluts från statistik och kalibrering samt att tidigare köpta rapporter kan öppnas. Produktionssättning förutsätter uttryckligt godkännande av produktägaren.

Fjärrprovet, rapportåtkomsten, den oautentiserade HTTPS-spärren, sökmotorskyddet och det oförändrade produktions-ID:t har verifierats. Ingen produktion har publicerats.
