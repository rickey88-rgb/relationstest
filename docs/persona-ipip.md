# Persona 2.0 för produktgranskning

**Uppdatering 14 december 2026** · [Premiumrapportens andra utgåva](persona-ipip-premium-2.md) ersätter uppgifterna nedan om rapportversion, diagram, kombinationsurval, exempel och rapportprov. Den här sidan beskriver den första leveransen och dess plattformsintegration.

Arbetet ligger i `codex/persona-2` från `persona-pre-2.0-20261214` (2807769). Granskningen avser den lokala utvecklingsversionen. Inga produktionsdata, hemligheter eller pågående Kontrollcenter-ändringar följde med. Ingen driftsättning eller migrering har gjorts mot en extern miljö.

## Öppna och prova

Kör `npm run dev -- --webpack -H 127.0.0.1 -p 3182` i arbetskopian när servern är avstängd. Öppna [Persona](http://127.0.0.1:3182/persona), [testet](http://127.0.0.1:3182/persona/test) eller [fiktiva rapporter](http://127.0.0.1:3182/persona/dev-ipip). En explicit paus i befintlig proxy gäller även nya Persona. Utvecklingskopian behöver inga skarpa inställningar.

- Prova att hoppa över första frågan, ändra nästa och slå på sparning. Ladda om. Svara klart och återvänd till frågan du hoppade över.
- Efter testet går det att visa och ladda ned ett kort med vald information. Inget publiceras på webbplatsen. Det personliga resultatet stannar i webbläsaren tills användaren väljer köp.
- Se alla kapitel via fiktiva profiler. Växla mellan variation, kontrast och mittpunkt. Hämta PDF från respektive rapport. Exempelvyn kan inte ta emot egna svar eller ge köpbehörighet.
- Den fristående arbetskopian saknar avsiktligt produktionskonfiguration. Köpknappen är stängd där. Det isolerade köpflödet med testdubblar beskrivs nedan.

## Underlag

JSON-filen är bevarad som `tests/persona/ipip/reference.json`. Kör `python scripts/persona-ipip.py --xlsx "sökväg till arbetsboken"` för kontroll med en separat Python-miljö som har openpyxl. Flaggan `--write` återskapar den här versionens TypeScript-fil. Uppdatera aldrig en såld version på plats.

Samtliga fråge-ID:n, ordning, original och utkast, dimensioner, fasetter, poängriktningar, fem svarstexter, instruktion, granskningsposter och källadresser stämmer. Grupperingen i Excel börjar med de 15 spärrade medan JSON:s gransknings-ID:n är i nummerordning. Bäckström-ID för J120-049 är tomt i JSON och visas som ”Ingen direkt träff” i Excel. De 119 övriga träffarna innebär ingen svensk validering. Alla 120 engelska original kunde också jämföras mot [IPIP:s nyckel](https://ipip.ori.org/30FacetNEO-PI-RItems.htm) efter normalisering av engelsk text. Fasett och riktning stämde för alla.

Metodunderlaget s. 3–5 bekräftar 120 frågor, originalordning och hanteringen av bortfall. Konkurrentanalysens tidigare hypotes med 80 frågor och 20 fasetter har därför inte använts. Exemplet på s. 4 ger N2 = 10. Uteblivet svar 96 lämnar N2 och N utan värde.

[Språklistan](persona-ipip-sprak.md) innehåller 70 konkreta alternativ, original, arbetslydelser, riktning och risker. Inget alternativ har ersatt originalutkastet. Spärrade J120-nummer är 005, 007, 021, 023, 028, 037, 053, 070, 076, 080, 082, 088, 098, 110 och 118. Kontrollera särskilt 028 och 088 om röstning, överförbarheten av O6 samt frågor som kräver specifika erfarenheter. Besluta om varje spärr och provläs de övriga 55 med tvåspråkiga granskare och deltagare. Dokumentera motiv, ändrad innebörd och ny versionsidentitet vid ändringar.

## Förebilder och avgränsningar

Undersökningen före implementationen kombinerade publika sidor och de dokumenterade användartesterna i konkurrentanalysen s. 3–5 och 8. Inga konkurrentköp gjordes. Inloggade eller betalda vyer och deras mobilbeteende har inte verifierats självständigt.

| Källa | Observation och tillämpning |
| --- | --- |
| [16Personalities](https://www.16personalities.com/free-personality-test) och [premium](https://www.16personalities.com/premium/career-suite) | En enkel introduktion och tydlig fortsättning. Persona visar egna sammanhängande skalor och ett valbart bildkort utan typkoder. |
| [BigFive-test.com](https://bigfive-test.com/sv) och [testet](https://bigfive-test.com/sv/test) | Kort rytm, fem namngivna svar, progress och fördjupning per dimension. Persona följer den medföljande svenska banken och använder en fråga åt gången även på mobil. |
| [Truity](https://www.truity.com/test/big-five-personality-test) | Ett grundresultat och ett synligt rapportprov före köp. Persona använder samma beräknade exempelprofil på landningssida och betalvägg. |
| [Personlighet.se](https://personlighet.se/) och [testet](https://personlighet.se/test) | Lättlästa steg och tydlig skillnad mellan grundresultat och rapport. Tillbaka och automatisk progression finns även här. |

## Modell och leverans

Versionerna är `persona-sv-arbetsbank-0.1`, `johnson-120-sum-1` och `persona-ipip-report-sv-1`. Motorn accepterar ID och heltal 1–5 eller null. Den avvisar dubbletter, okända ID:n och fel typer. Saknade ID:n räknas upp. Inga värden fylls i. Fullständig profil och köp kräver 120 svar. Positionslistan vid köp är bunden till bankens fasta version.

65 svar summeras direkt och 55 som 6 minus svaret. Varje fasett har fyra svar, varje dimension sex fasetter. Skalpoängen är 100 gånger skillnaden från minsta råvärdet delat med 16 respektive 96. N behåller riktningen. Ingen totalsumma, rangordning mot befolkningen eller diagnos används.

Redaktionella gränser i utvecklingsversionen ligger vid 37,5 och 62,5 för dimensioner och vid 9 respektive 15 råpoäng för fasetter. Det är val för texturval som ska granskas. Samtliga skalor är kontinuerliga. Elva par har fyra riktade läsningar och en öppen läsning där någon sida saknar tydlig riktning. Avstånd från skalans mittpunkt används för prioritering, aldrig som mått på säkerhet. O6 är undantagen från personliga råd och delningsinsikt på fasettnivå. Den ingår enligt originalnyckeln i öppenhet. Rapporten använder inga externa AI-anrop.

Före köp ligger svaren i minnet. Frivillig lokal lagring använder Personas befintliga mönster med separat versionsnyckel. Utkast rensas vid nästa läsning efter sju dagars inaktivitet. Uppgifterna ligger okrypterade i webbläsaren fram till rensning. Vid delad enhet bör sparning vara av. Lokal radering och kontoradering är skilda åtgärder. Vid avbruten Stripe-navigering krävs lokal sparning för återkomst till samma svar. Delningsbilden skapas lokalt som PNG 1080 × 1440 och delas bara på användarens initiativ.

Det gemensamma flödet för `persona_test` används med en separat version. Den befintliga Supabase-funktionen validerar pris, engångsköp i SEK och samtycke, provöppnar det krypterade underlaget samt verifierar rapportens kontrollsumma. För köp med nytt rapport-ID krävs också `TEST_ACCOUNTS_PERSONA_IPIP_ENABLED`, befintlig aktivering för Persona, fungerande gäståterställning och konfigurerad mejltjänst. Pris och versionsuppgifter kontrolleras på båda sidor. Vid kommersiell prisändring efter första köp måste även historiska priser bevaras för läsning.

Gästbehörighet, konto, gallring, ersatta betalningar, tvister och spärr efter radering följer plattformens kontroll vid öppning. Ett signerat betalningsmeddelande med verifierat köp utlöser ett neutralt leveransmejl till betalningsadressen med instruktioner för Mina sidor. Leverantörens idempotensnyckel är bunden till köpet. Mejlet innehåller inga svar eller bilagor. PDF genereras lokalt från den öppnade rapporten med befintliga jsPDF. En nedladdad fil går inte att återkalla. Gäståtkomst gäller högst sju dagar från påbörjat köp. Kunden väljer eventuell längre kontolagring separat efter betalning, även med befintligt konto.

## Ändrade områden

| Sökväg | Funktion |
| --- | --- |
| `app/persona/{layout,page,LegacyLanding}.tsx`, `app/persona/test/{layout,page}.tsx`, `app/persona-v61/page.tsx` | Befintliga vägar, utvecklingsval, metadata och bevarad tidigare ingång. |
| `app/persona/_ipip/{bank,settings,score,draft,overview,example}.ts` | Arbetsbank, pris, versioner, svar, beräkning, grundresultat och syntetiska profiler. |
| `app/persona/_ipip/{interpretations,pairs,strengths,report,pdf}.ts` | Svenskt innehåll, beslutsregler, kapitel och PDF. |
| `app/persona/_ipip/*.tsx`, `persona.module.css`, `app/persona/dev-ipip/page.tsx`, `public/persona/*` | Egen profilillustration, delningsmetadata, test, betalvägg, bildkort, webbvy och exempel. |
| `app/persona/_ipip/commerce.server.ts`, `app/_lib/testAccounts/{answerDescriptions,directHandler.server,guestRecovery.server,payment.server,service.server,store.server}.ts`, `app/mina-sidor/tester/ReportView.tsx` | Godkända Persona-grenar för version, belopp, återöppning, leverans och presentation. |
| `app/persona/_ipip/metrics.ts`, `app/_analytics/firstParty.ts`, `supabase/migrations/202612140001_persona_ipip_metrics.sql` | Samtyckesstyrda, sammanräknade händelser för Persona. SQL-filen är en förberedd begränsningsändring. |
| `scripts/persona-ipip.py`, `tests/persona/ipip/*`, `docs/persona-ipip*.md` | Kontroll av källor, testprogram och granskning. |

Tidigare V1–V5, de frysta V6.1-versionerna, utkast, lagringsvägar och läsare har bevarats. De gamla 40 frågorna, kapitelövergångarna och kompletteringarna ingår inte i det nya testet. Isolerade historiska köp har provats. Inga externa kundregister lästes och antalet verkliga tidigare köp är okänt. Inventera sådana köp före eventuell framtida avveckling. Ingen historisk produkt eller post har tagits bort.

## Statistik och SEO

Plattformens statistikinställning gäller. Befintliga räknare används för sidvisning, start, 25/50/75 procent, slutförande, betalvägg och påbörjad betalning. Nya tillåtna händelser för Persona är `persona_start_click`, `persona_more_click`, `free_result_view`, `persona_share_preview`, `persona_share_save` och `persona_share_native`. Kontrollera per dygn i `rv_first_party.product_day` efter godkänd migrering. Ingen ny kontrollcentervy har byggts. Mätningen av slutföranden är begränsad av plattformens befintliga minne per sidladdning vid återupptagna test. Köp och omsättning hämtas ur plattformens Stripe-verifierade journal för `persona_test`. Bekräfta att aktivt pris mappas dit vid ett godkänt provköp. Ingen ytterligare extern spårning har införts.

Landningssidan ger serverrenderad text, en H1, canonical, Open Graph, delningsbild och WebPage-data. Test och exempel är noindex. Privata rapporter ligger på Mina sidor med befintligt indexeringsförbud och skyddad läsning. Den befintliga pausen och webbplatskartans undantag ligger kvar. Besluta om återinförande i webbplatskarta och interna produktlänkar inför lansering. Inga CTA-knappar eller andra produkters SEO har ändrats.

## Före publicering

1. Besluta om de 15 spärrarna och bearbeta de 55 övriga. Granska samtycke, känsliga frågor, gästlagring, kontolagring och information om lokal lagring. Pröva svensk begriplighet och rapporttexter innan starkare mätpåståenden övervägs.
2. Godkänn grundresultatets omfattning, tolkningströsklar, säljtexter och pris. 79 kr och 12–18 minuter är arbetsantaganden. Mät tiden, inklusive mobil, och testa med skärmläsare och i Safari på en fysisk telefon.
3. Frys slutlig bank, texter och rapportversion innan första försäljning. Byt utvecklingsgrinden först efter uttryckligt klartecken och bestäm vilka rapportprov som ska vara publika.
4. Granska och kör statistikmigreringen i rätt miljö först efter godkännande. Paketera befintlig kundfunktion med versionsstödet. Stäm av samtycke, prislista, journal, leveransmejl, gästlänk och tillgång vid återbetalning med ett separat godkänt provköp.
5. Vid återställning stängs försäljningen först. Behåll läsarna för varje såld version. Kör om regressionstesterna och hantera äldre fel i respektive ansvarigt område. Ingen driftsättning ingår i denna leverans.

Se [provningsprotokoll](persona-ipip-provning.md) för reproducerbara kontroller och begränsningar.
