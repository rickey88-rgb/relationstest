# IQ 2.0 – slutrapport för preliminär estimeringsmotor

## Leveransstatus

Den godkända teoretiska modellen är implementerad lokalt, tillsammans med resultatfrysning, intern kalibreringsdashboard, metodiksida, teoretiska percentiler och analyssekvens. **Ingenting är publicerat i produktion. Försäljningen är fortfarande stängd.** Ingen produktionsmigration, verklig betalning, kundmejl, commit eller push har genomförts.

Denna rapport ersätter metod- och lanseringsstatusen i [den tidigare implementationsrapporten](iq-2-implementation.md). Kravet där på empiriska normer före varje IQ-estimat har ersatts av det uttryckliga produktbeslutet att lansera en transparent teoretisk modell. Det innebär inte att testet har blivit psykometriskt validerat.

Frågebankens innehåll, facit, uppgiftsfärger, exponeringstider och övergripande produktlayout har inte ändrats i denna modellimplementation. Tidigare arbete med frågebanken beskrivs separat i [frågegranskningen](iq-2-question-review.md).

## Modell och parametrar

| Del | Version |
|---|---|
| Frågebank | `iq2-questions-1` |
| Minnesexponering | `iq2-exposure-1` |
| Poängmodell | `iq2-balanced-2` |
| Teoretiska parametrar | `iq2-theory-1` |
| Rapport | `iq2-report-2` |

[Kanonisk parameterfil](../app/iq-test/iq2/theory-parameters.json) innehåller samtliga 48 parametrar och individuella motiveringar. [Läsbar parametertabell](../output/iq2-model-v2/modellparametrar.md) återger samma data. Samtliga a=1; inga diskriminationsparametrar har skattats från deltagare.

| Område | b för uppgift 1–8 |
|---|---|
| Abstrakt | −1,8; −1,4; −0,9; −0,5; 0; 0,2; 0,6; 1,3 |
| Spatialt | −0,8; −0,4; −0,4; −1,3; 0,1; 0,2; 0,5; 1,1 |
| Numeriskt | −2; −1,3; −0,6; −0,5; −0,2; 0,3; 0,9; 1 |
| Arbetsminne | −1,2; −0,6; −1; 0,3; 0; 0,1; 0,5; 1,4 |
| Verbalt | −1,8; −1,6; −0,3; −1,2; −0,4; 0,1; 0,1; 0,4 |
| Logiskt | −1,8; −1,3; −0,7; −0,5; 0; 0,2; 0,9; 1,1 |

b anger en konstruktionsbedömning av komplexitet på den antagna θ-skalan. Det är inte en observerad svårighet eller en oberoende anknytning till befolkningens IQ. Den avsedda svårighetsordningen i banken och de individuella bedömningarna behöver inte sammanfalla.

c är blind slumpchans: 1/6 för abstrakta/spatiala flervalsfrågor, 1/4 för numeriska/verbala/logiska frågor, 9^(−längd) för visuella sekvenser, 10^(−längd) för siffersekvenser och 1/8008 för positionsmönstret. Verkliga strategier och delkunskap kan ge andra sannolikheter. Minnesuppgifternas mycket låga c innebär inte att de är empiriskt lätta att mäta eller saknar felkällor.

### Beräkningskedja

1. Rätt svar ger xᵢ=1, fel och timeoutobesvarat xᵢ=0. Minnesuppgifter kräver exakt återgivning; positionsmönster jämförs utan inbördes ordning.
2. För varje område d med åtta uppgifter: C_d=Σcᵢ, r_d=Σxᵢ, q_d=(r_d−C_d)/(8−C_d).
3. Q=(q₁+…+q₆)/6. Alla sex områden har samma områdesvikt. Negativa chansjusterade delvärden behålls; de klipps inte före sammanvägningen.
4. Förväntad uppgiftskurva: pᵢ(θ)=cᵢ+(1−cᵢ)/(1+exp(−aᵢ(θ−bᵢ))). T(θ) beräknas genom att ersätta xᵢ med pᵢ(θ) i samma områdesbalansering.
5. T(θ)=Q inverteras monotont med 60 halveringssteg inom θ∈[−2,2]. IQ=avrunda(100+15θ).
6. Percentil=avrunda till en decimal av 100Φ((redovisat IQ−100)/15). Den beräknas från det avrundade heltalet så att siffra och percentil överensstämmer.

Detta är ett områdesbalanserat prestationsindex med teoretisk testkurva, inte en empiriskt skattad person-IRT-modell. b påverkar referenskurvan men ger ingen extra belöning för ett visst korrekt svårt svar. Samma antal rätt per område ger samma estimat oavsett vilka frågor inom området som var rätt. Efter chansjustering är bidraget från en ytterligare rätt uppgift 1/[6(8−C_d)]. Områdena väger lika men varje enskild råpoäng får därför inte exakt samma storlek mellan områden med olika chansnivå.

Ingen svarstid ingår i formeln. Tidsgränsen har ändå en indirekt effekt: uppgifter som inte hinns med ger noll enligt produktbeslutet. Modellen får inte beskrivas som helt opåverkad av testets tidsvillkor.

### Bedömbart underlag, avbrott och yttervärden

Ett estimat kräver minst 36 faktiskt besvarade uppgifter, minst fyra svar i minst fem områden och inga registrerade tekniska avbrott. Detta är en dokumenterad produktregel, inte en validerad psykometrisk gräns. I den fasta områdesordningen kan sista området ha noll besvarade vid timeout, samtidigt som alla sex områden fortfarande väger lika.

Vid otillräckligt underlag visas genomförandeinformation och köp spärras. Serverns rapportobjekt behåller delresultat, men lämnar IQ och percentil som null. Tekniskt störda minnesmoment ska inte bli ett lågt sammanvägt IQ. Andra okända störningar, distraktion eller hjälpmedel kan systemet inte säkert detektera.

Modellen redovisar 70–130. Q utanför kurvans ändpunkter markeras som ≤70 respektive ≥130 med motsvarande teoretisk percentilgräns. I PDF används orden Högst och Minst eftersom standardfonten saknar tillförlitliga olikhetstecken. Dessa gränser gäller modellen; de är inte säkra gränser för verklig generell begåvning. Inte heller intervallet 70–130 är empiriskt validerat. Inga konfidensintervall eller kliniska standardfel fabriceras.

## Simulering, känslighet och höga resultat

[Fullständiga tabeller](../output/iq2-model-v2/simulering.md) och [maskinläsbara resultat](../output/iq2-model-v2/simulation.json) kan återskapas med `node scripts/iq2-model-analysis.cjs`. Slumpfrö 20261219; 2 000 försök per nivå; 12 000 totalt. Svaren genereras oberoende med den egna antagna modellen. Detta är program- och känslighetsanalys, inte empirisk validering.

| Genererande skalvärde | Förväntat rätt / 48 | Medel redovisat modellvärde | Vid övre gränsen |
|---:|---:|---:|---:|
| 70 | 15,81 | 73,16 | 0/2000 |
| 85 | 22,32 | 84,40 | 0/2000 |
| 100 | 30,48 | 100,50 | 0/2000 |
| 115 | 38,05 | 115,35 | 33/2000 |
| 130 | 43,26 | 127,38 | 986/2000 |
| 145 | 46,02 | 129,92 | 1917/2000 |

Vid genererande 70 hamnar 1001/2000 vid nedre gränsen. Klippningen drar låga redovisade medel uppåt och höga nedåt. Tabellen redovisar numeriska gränsvärden som 70/130 för summering; ett gränsmärkt kundresultat är inte ett exakt sådant IQ.

Under samma antaganden återstår bara cirka två fel vid nivån 145. 95,85 procent av simuleringarna där träffar övre redovisningsgränsen. Banken ger därför inte stöd för en trovärdig exakt separation mellan exempelvis 130, 140 och 145. Att flytta gränsen skulle bara skapa fler siffror; bättre uppgifter, fler informativa svåra uppgifter och empirisk anknytning krävs först.

En gemensam förskjutning av alla b med −0,5 / 0 / +0,5 ger 93 / 101 / 108 för kontrollprofilen med 31 rätt. Utan klippning motsvarar en gemensam b-förskjutning en lika stor θ-förskjutning, alltså cirka 7,5 skalpoäng för 0,5. En nominell heltalssiffra är därför inte ett bevis på en poängs precision.

Om svårigheterna har underskattats kan modellen underskatta prestationen på den avsedda referensskalan; motsatt fel kan ge överskattning. Vi vet ännu inte riktning eller storlek i verkliga personer. Det går inte att avgöra detta med en enda användares tidigare IQ-värde. Ingen sådan individuell anpassning har gjorts.

Exempel med samma råsumma: 6/5/3/4/7/6 ger 101; 6/5/5/2/7/6 ger 102; 6/5/1/6/7/6 ger 100. Skillnaderna följer chansjustering och lika områdesvikt. Jämna profiler med 24, 30, 36 och 42 rätt ger 88, 99, 110 och 125. Full poäng ger ≥130.

## Det tidigare sparade försöket

De befintliga svaren har återanvänts direkt och kontrollerats utan att källfilen ändrades av analysen. 31/48, områden 6/5/3/4/7/6, 48 besvarade och inga tekniska avbrott. Registrerad uppgiftstid cirka 28 minuter 16 sekunder; den ger ingen bonus eller extra bestraffning.

Q=0,5694411678, θ=0,0596405422, 100+15θ=100,8946081324 → **IQ-estimat 101**, **teoretisk percentil 52,7**.

- [Personlig premiumrapport som PDF](../output/iq2-model-v2/ditt-sparade-forsok.pdf).
- [Alla 48 svar jämfört med facit och full beräkningskedja](../output/iq2-model-v2/ditt-sparade-forsok.md).
- [Sanerat beräkningsresultat](../output/iq2-model-v2/ditt-sparade-forsok.json), utan åtkomsthemligheter.

Detta är ett separat utvecklingsfall och inte ett normeringsankare. En tidigare köpt rapport skrivs inte över av denna separata beräkning.

## Lagring, frysning och integrationsändringar

Servern sparar ett rapportobjekt när ett försök avslutas. Efterföljande hämtningar återanvänder objektet. Checkout utgår från det färdiga objektet och fryser en krypterad köpögonblicksbild. Rapportläsare, Mina sidor, kvitto och webhook accepterar både rapportversion 1 och 2 utan att räkna om tidigare köp. Även äldre PDF-/delningsrendering finns kvar separat.

Äldre sparade svar med samma fråge- och exponeringsversion kan öppnas; en ändrad poängversion ensam kastar inte bort dem. En redan fryst rapport behåller sin version. Alla versioner följer rapporten.

Modellparametrarnas format, antal, ordning, områden, giltiga värden och överensstämmelse med frågebanken kontrolleras. Kandidatsimulering kan inte aktivera en modell. En kommande modelländring kräver en granskad parameterfil, ny version och vanlig release. Godkännandefältet betyder produktbeslut, inte empirisk validering.

Kundernas befintliga serverpaketering behövde utökas för JSON-parameterfiler. Dessa paketeras som statiska ESM-moduler; den frysta modellen testas även i det faktiskt genererade paketet.

## Internt kalibreringscenter

Dashboarden är integrerad i befintliga Kontrollcenter och använder dess administratörskontroll. API:t nekar obehöriga innan data läses. Svaren till dashboarden är aggregat och innehåller inte individuella försöks-ID:n, råa personliga svar eller åtkomsthemligheter. Parameterredigering är en läsande jämförelse med samma autentisering och ursprungskontroll, utan aktiveringsknapp.

Den visar genomförda/bedömbara/fullständiga försök, 0–48-histogram, medel/median/stickprovs-SD, skevhet/excesskurtosis, områdesfördelningar, per-uppgift-andel rätt, distraktorval, tider, obesvarat och avbrott, item–rest, områdeskorrelationer, golv/tak och modellgränser. Den visar frysta modellgrupper, frågeversioner, rå- och IQ-fördelningar samt omräknade kandidatresultat och skillnader mot aktuell modell.

| Mått | Avgränsning |
|---|---|
| Råpoäng | Alla kompatibla avslutade försök, även ofullständiga; detta sägs i gränssnittet |
| Andel rätt per fråga | Svar med registrerat bedömbart värde; bortfall och tekniskt avbrott separat |
| Skevhet/kurtosis | Momentbaserade deskriptiva mått; visas först vid n≥20 och positiv varians |
| Item–rest | Fullständiga ostörda försök, n≥50, minst 10 rätt och 10 fel; aktuell uppgift tas bort ur totalen |
| Områdeskorrelationer | Fullständiga ostörda försök, n≥50 och positiv varians |
| Fryst IQ | Det ursprungliga sparade värdet, aldrig omräknat |
| Modellsimulering | Endast kompatibel aktuell bank och bedömbara försök; inga lagringsändringar |

Trösklarna är försiktighetsregler, inte statistisk garanti. Versionslösa eller inkompatibla lokala poster räknas och hoppas över. Den aktuella bankens facit får inte användas för att tyst räkna om framtida andra frågeversioner. Nu finns bara `iq2-questions-1`; framtida bankversioner behöver registrerad kompatibilitet och egna facit. Lokalt blandas manuella och automatiska utvecklingsförsök och detta märks tydligt. I produktion läses högst 10 000 sessioner; begränsningen visas. Omtestning dedupliceras inte till personer, eftersom arkivet inte samlar identiteter.

### Frivilligt kalibreringsunderlag

Ordinarie aktiva testsessioner gäller i sju dagar. En separat kopia av avslutade försök kan efter frivilligt samtycke sparas för kalibrering i högst 180 dagar. Produktionskopian krypteras, har RLS och saknar köp-/webbläsarhemligheter. Skrivning och återkallelse sker i samma databastransaktion som sessionsuppdateringen. Migrationen finns i `migrations/20261219_iq2_calibration.sql`; den är inte körd i produktion.

Valfri extern referens sparar endast källtyp klinisk/online, IQ-tal, år och uttryckligt samtycke. Ingen uppladdning av intyg eller namn krävs. Källtyperna redovisas separat som självrapporter, inte verifierade ankare, och påverkar inte resultat eller pris. Detta är förberett insamlingsstöd, ingen automatisk klinisk länkning.

Återkallelse tar bort arkivkopian och den externa referensen. Självbetjäningen fungerar under försökets sjudagarsgiltighet; därefter hänvisas till support med försöksreferens. Köpta rapporter påverkas inte. Rutinen för senare supportåterkallelse och schemalagd rensning måste fungera före aktivering. Rensningsjobbet måste fortsätta köras med arkivstödet aktiverat så länge arkivdata finns; att bara stänga en funktion ersätter inte radering.

## Kundkommunikation och analyssekvens

Positioneringen ”Nästa generations IQ-test” och produktens grundutseende behålls. Före betalning står den beslutade korttexten: ”IQ-estimatet och percentilen är modellbaserade. Testet är ännu inte befolkningsnormerat. Läs mer om vår metodik.” Den separata metodiksidan beskriver formler, chans, viktning, gränser, underlag, begränsningar, versioner och plan.

Rapportens normalfördelning är märkt som teoretisk referensfördelning. Exempelrapporter genereras från tydligt fiktiva svar genom samma motor; deras IQ-siffror skrivs inte in manuellt. PDF och delningskort visar samma modellstatus och gränsmarkeringar.

Analyssekvensen använder sex geometriska komponenter som sammanfogas till en hexagon, med grafit, kobolt och pärlvitt. Den startar parallellt med sista svarets lagring/beräkning eller avslut vid timeout. Normal visning är cirka fem sekunder; reduced motion använder statisk geometri och cirka 800 ms. Övergången kräver både passerad presentationstid och ett faktiskt färdigt serversvar. Fel återgår till återanslutningsvyn; ingen låtsad färdigberäkning visas. Det finns inga externa AI-anrop och inga individuella poäng i animationens data. Omladdning efter en färdig visning behöver inte spela den igen.

## Verifiering

| Kontroll | Resultat och omfattning |
|---|---|
| `theory.test.cjs` | Godkänt: alla sex områden, personlig kontrollprofil, tidsoberoende, 100 slumpade profiler med monotona förbättringar, timeout/minimiunderlag, tekniska avbrott, percentil/gränser, frysta sessionsresultat, aggregat, ogiltiga lokala poster, kandidatsimulering och v1/v2-export |
| `analysis.test.cjs` | Godkänt: fem sekunder/800 ms, tidigt och sent serversvar, ingen förtida övergång, timerstädning |
| `calibration.test.cjs` | Godkänt: administratörsspärr före läsning, aggregat utan identiteter, ursprungskontroll, simulering, riktig migration i isolerad PGlite, krypterad opt-in-lagring, idempotens, RLS, återkallelse och utgång |
| `commerce.test.cjs` | Godkänt: äldre och nya frysta rapporter, riktig isolerad databas/kryptering, pris/produkt/valuta, samtidighet, kvittoåterförsök, exakt återställning, betalning/ägarskap/återbetalning/radering; simulerad Stripe/Resend |
| `webhook.test.cjs` | Godkänt: syntetiskt signerad webhook, verifiering före journal/mejl, idempotens och leveransåterförsök |
| `http.test.cjs` | Godkänt: alla 48 frågor över loopback med riktiga minnesväntetider, omladdning, dubbletter, försöksbindning, CSRF, privata svar, referenssamtycke/återkallelse, spärrat köp |
| `iq2.test.cjs` | Godkänt: oförändrad bank, geometri/facit, gamla poängregler, timer, replay/dubbelskrivning, äldre export |
| Kund-edge-paket | Godkänt: 131 moduler, 326 lokala importer och 9 dynamiska importer; modellens JSON finns med och kan exekveras; befintliga 24 frysta personaprofiler passerar |
| Typkontroll och avgränsad ESLint | Godkänt för IQ-modulen, nya routes, dashboard och berörda paketerings-/analysfiler |
| Produktionsbygge | Godkänt lokalt med isolerad konfiguration; befintligt juridiskt byggkrav för annan produkt fick syntetiska processvärden, inga permanenta miljöändringar |
| Produktionsspärrar | Godkänt lokalt: gamla IQ-sidan kvar, preview/facit/analysdemo/lokal dashboard/API/reset stängda, checkout spärrat, OG 1200×630 |
| Visuell granskning | Dashboard och analyssekvens i webbläsare; rapport vid 390 CSS-pixlar utan dokumentöverströmning; fem PDF-sidors innehåll samt särskilt gränsvärdesexport granskade |
| Simulering | 12 000 syntetiska svarsmönster, fasta profiler och parameterskift; separat sparat personligt försök kontrollerat utan ändring av källfil |

Webbläsargranskningen fångade versionslösa lokala testposter som kraschade dashboarden. PDF-granskningen fångade felaktiga olikhetstecken i standardfonten. Båda är rättade. Kundpaketets regressionsprov fångade saknat JSON-stöd, vilket också är rättat.

Tre äldre kontoportaltester var röda redan i föregående arbetsfas (`stage7-parity`, `stage7-client`, `stage7-http-ui`): förväntningar på spårningsargument, React-mock respektive äldre rubrik. De räknas inte som godkända här och har inte återkörts i denna avslutande modellgranskning. Arbetsytan innehåller många andra pågående ändringar; denna rapport är inte ett godkännande av hela arbetsytan.

## Faktiska begränsningar och lanseringshinder

Modellen kan stödja reproducerbar summering av prestation på dessa uppgifter, transparent chansjustering, en preliminär modellskala och matematisk normalpercentil. Den kan inte stödja en uppmätt befolkningsrang, kliniskt IQ, diagnos, Mensa-behörighet, verifierad reliabilitet/validitet, säker förändringsmätning eller precision vid 145.

Den centrala okända faktorn är den absoluta anknytningen till verklig förmåga. Ett teoretiskt medel 100 och SD 15 ger inte normering. Lokalt beroende, språk/skolkunskaper, enhet, träning, hjälpmedel, självselektion, bortfall och bara åtta frågor per delområde begränsar tolkningen. Inga åldersnormer, verifierade kliniska referenser eller representativa deltagardata finns i leveransen.

Före aktivering återstår:

1. Produktägarens uttryckliga publiceringsgodkännande efter granskning av denna modellversion.
2. Migrationer för IQ-sessioner/kvitton och kalibreringsarkiv i avsedd miljö, korrekt krypteringskonfiguration, administratörsåtkomst och fungerande schemalagd rensning. Ingen verklig nyckel ska kopieras till loggar eller arbetsdokument.
3. Verifierad supportprocess för sen återkallelse samt granskning av integritetstexter, frivilligt kliniskt referensstöd och retention innan arkivet aktiveras.
4. Riktigt end-to-end-prov med avsedd Checkout-konfiguration, webhook, journal, kvittomejl, gästlänk, Mina sidor, andra enhet och återbetalning. Isolerade leverantörsmockar ersätter inte detta. Befintlig gemensam betalningskod kräver live-pris i verkligt IQ-flöde; inget köp eller lägesbyte har utförts här.
5. Riktig administratörsinloggning i driftsmiljön och kontroll av datainflöde. Den lokala visualiseringsvyn och isolerade behörighetstesterna ersätter inte denna driftkontroll.
6. Slutprov på fysisk iPhone/Android, skärmläsare och native delning samt bedömning av arbetsytans befintliga röda regressionstester. Reduced motion är kod-/timertestat; ingen separat OS-inställning ändrades i granskningen.

Lanseringsbeslutet kräver enligt produktbeslutet inte en färdig normeringsstudie. Det kräver däremot att den preliminära modellstatusen och dess begränsningar accepteras och kommuniceras korrekt.

## Framtida empirisk kalibrering

Börja med oberoende innehållsgranskning och pilotdata: lösningsandelar, distraktorer, tidsvillkor, bortfall, item–rest och lokalt beroende. Undersök ålders-/språk-/enhetsskillnader och om ordningen ger systematiskt tidsbortfall. Skapa ett planerat urval för extern anknytning; håll verifierade kliniska resultat skilda från självrapporter och andra onlinetest.

Pröva därefter kandidatparametrar med dokumenterade identifieringsvillkor, lämpliga modeller, hållutdata och känslighetsanalyser. Skatta inte kundernas medel till 100 eller SD till 15 per automatik. En representativ normeringsstudie är ett separat arbete. För högre mätområde behövs fler empiriskt informativa svåra uppgifter och tillräckligt underlag där, inte bara högre numerisk maxgräns.

Varje förbättring granskas, versionssätts och aktiveras manuellt. Äldre köpta rapporter fortsätter att öppnas från sina frysta data.

## Lokal granskning

- [Kalibreringsdashboard, lokal läsvy](http://127.0.0.1:3010/iq-test/ny/kalibrering). Data kan innehålla automatiska försök; aktiva hämta-/simuleringsknappar kräver ordinarie adminbehörighet.
- [Analyssekvens](http://127.0.0.1:3010/iq-test/ny/analys).
- [Exempelrapport](http://127.0.0.1:3010/iq-test/ny/exempel).
- [Metodiksida](http://127.0.0.1:3010/iq-test/fordjupning).
- [Hela förhandsversionen](http://127.0.0.1:3010/iq-test/ny).

`IQ2_LAUNCH_APPROVED` är fortsatt avstängd. `IQ2_STORAGE_ENABLED` och `IQ2_CALIBRATION_ENABLED` får aktiveras i avsedd miljö först efter att lagringen är förberedd. Vid återställning stängs nya köp med launchflaggan, medan gamla rapportläsare, betalningsverifiering och kunddata behålls. Ingen automatisk omkalibrering finns.
