# Persona Premium · Andra utgåvan

Granskning 14 december 2026 på grenen `codex/persona-2` efter första leveransen `9fdba33`. [Landningssidan](http://127.0.0.1:3182/persona) har ett eget fingeravtryck i SVG och rubriken ”Vem är du egentligen?”. Typografin för namnet och illustrationen är bevarade.

## Läs och jämför

Alla exempel bygger på syntetiska svar. Namnen i menyn hör till provfilerna. De används aldrig för att klassificera en person.

| Webbrapport | Sidor | Ord i avslutningen | Vad du kan granska |
| --- | ---: | ---: | --- |
| [Variation](http://127.0.0.1:3182/persona/dev-ipip?profil=variation) | 24 | 579 | Omväxling och ordning, ledarskap och eftertanke. Att lätt få kontakt hålls isär från att vilja delta i stora grupper. |
| [Kontrast](http://127.0.0.1:3182/persona/dev-ipip?profil=kontrast) | 24 | 543 | Motsatta fasettpoäng mot Variation. Invanda rutiner går ihop med en friare arbetsyta. Snabba beslut kan följa på någon annans initiativ. |
| [Samspel](http://127.0.0.1:3182/persona/dev-ipip?profil=samspel) | 24 | 504 | Stora sällskap och medkänsla tillsammans med känslighet för press. Stark irritation kan vara svår att uppfatta utifrån när få hårda ord hörs. |
| [Fokus](http://127.0.0.1:3182/persona/dev-ipip?profil=fokus) | 24 | 561 | Idéintresse och uthållighet i ett mindre sammanhang. Lust att utforska en tanke kan förenas med väletablerade rutiner. |
| [Tempo](http://127.0.0.1:3182/persona/dev-ipip?profil=tempo) | 24 | 618 | Spänning, initiativ och snabba val. En kort försöksperiod skiljs från ett långsiktigt åtagande. |
| [Mittpunkt](http://127.0.0.1:3182/persona/dev-ipip?profil=neutral) | 20 | 152 | Alla svar är 3. Öppna frågor ersätter påståenden som saknar stöd. Inga konstruerade styrkor eller kontraster. |

Länkarna gäller den lokala utvecklingsservern. Starta vid behov med `npm run dev -- --webpack -H 127.0.0.1 -p 3182`. Välj **Hämta PDF** på omslaget eller **Spara sammanfattningen som PDF** på sista sidan. Båda filerna skapas i webbläsaren.

## Innehåll och metod

Landningssidan och betalväggen presenterar alla tio kapitel, inklusive den avslutande helhetsanalysen. Din profil i korthet följer som en separat nedladdningsbar sammanfattning. Båda sidorna visar personlighetsradarn, initiativ och eftertanke samt ett utdrag ur helhetsanalysen för den fiktiva profilen Variation. Webbläsarprovet jämför kapitelförteckningen och utdraget med den fullständiga exempelrapporten.

- `interpretations.ts` innehåller tre läsningar per fasett. Den kundnära texten använder ordet delområden. Kopplingar till ett annat drag styrs separat av det dragets värde. Värderingsfasetten O6 hålls utanför kombinationer, råd, framträdande drag och helhetsanalys.
- `pairs.ts` omfattar 27 olika par. Varje par har fyra riktade tolkningar och en öppen fråga. Råpoäng högst 9 eller lägst 15 används som redaktionella gränser. Båda fasetterna ska nå en sådan gräns för att en riktad läsning ska användas. Prioriteringen utgår från den svagare av de båda signalerna, mätt som avstånd från skalans mittpunkt. En skillnad på några poäng avgör aldrig om två drag står i kontrast.
- `report.ts` väljer inom varje ämne par utan gemensamt delområde och återanvänder inte ett valt par i andra ämneskapitel. Svaga underlag får öppna frågor. Gränserna är regler för texturval och har ingen normativ eller diagnostisk innebörd.
- `synthesis.ts` knyter ihop beslut, drivkrafter, närhet, samarbete och reaktioner på krav. Fem särskilda mönster med tre delområden kan ge inledningen och avslutningen ett gemensamt tema. Andra kombinationer använder profilens tydligaste drag och relevanta stycken. Kortare analyser är avsiktliga när få drag framträder.
- `visuals.ts`, `ReportView.tsx`, `premium.module.css` och `pdf.ts` delar färgval, radarns koordinater, skalvärden och sammanfattning. Kunden kan alltid läsa en siffra vid sidan av grafiken. Siffrorna avrundas vid visning och är skalpoäng från 0 till 100.
- `score.ts` har en enda ändrad rad som anger rapportversionen `persona-ipip-report-sv-2`. Frågor, svar och poängberäkning är oförändrade. Beräkningar och rapporttexter är deterministiska. Inga AI-anrop sker.

## Verifiering

Slutkontrollen omfattade 68 godkända riktade tester, TypeScript och ESLint på berörda filer. Ett separat lokalt prov genererade rapporter för 180 ytterligare mönster. Chrome och Edge körde hela testet i mobil emulering, öppnade sex profiler och provade båda PDF-knapparna. Skärmbredder från 320 till 1280 pixlar kontrollerades. Radarns koordinater avrundas vid ritning för att undvika skillnader mellan servern och webbläsaren.

Alla 140 sidor i de sex rapporterna och de sex fristående sidorna renderades med Poppler. Sidöversikterna granskades visuellt, med enskilda sidor i större format. Vid omrendering efter de sista textändringarna jämfördes renderade bilder och de ändrade sidorna granskades igen. Textutdrag kontrollerades mot samtliga brödtexter, råd och avslutande stycken. Varje separat sammanfattning motsvarade sin rapports sista sida med anpassad sidfot.

Kör från projektroten med projektets befintliga verktyg och Playwright tillgängligt för webbläsarproven.

```powershell
node --require ./tests/persona/network-guard.cjs --test --test-concurrency=1 tests/persona/ipip/*.test.cjs tests/persona/integration-v61.test.cjs tests/persona/checkout.test.cjs app/persona/test/flow.test.cjs scripts/build-customer-edge.test.cjs app/api/intern-statistik/route.test.cjs
node node_modules/typescript/bin/tsc --noEmit
node tests/persona/ipip/browser.cjs
node tests/persona/ipip/browser.cjs --edge
```

## Avgränsning före publicering

Inga betalningsfiler, priser, statistikflöden eller andra produkter ändrades. Den befintliga versionskontrollen kräver att klient och rapportgenerator använder samma utgåva. En sparad provbeställning från den första IPIP-utvecklingsversionen kan inte öppnas av den nya utgåvan. Den första koden finns kvar vid `9fdba33`. Kontrollera före eventuell aktivering att inga sådana köp behöver fortsatt åtkomst. Tidigare Persona-generationers läsare är orörda.

Ingen produktionspublicering eller extern databasändring ingick. Granskningen är gjord på syntetiska profiler och ersätter inte sakkunnig bedömning av svensk översättning, tolkningar och gränsvärden. Fysisk telefon och skärmläsare återstår. [Föregående provningsprotokoll](persona-ipip-provning.md) beskriver äldre kända fel utanför den riktade sviten.
