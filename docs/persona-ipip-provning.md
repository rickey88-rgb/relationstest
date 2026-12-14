# Provningsprotokoll för Persona 2.0

Utvecklingsgren `codex/persona-2`, 14 december 2026. Se även [produktgenomgången](persona-ipip.md) och [språkgranskningen](persona-ipip-sprak.md).

## Resultat

| Prov | Utfall |
| --- | --- |
| Excel och JSON | 120 poster, 35 grupper, 70 språkposter, fem svarstexter, instruktion och källor kontrollerade. J120-049 saknar direkt Bäckström-träff i båda formaten. |
| Poäng | Varje frågas fem värden prövades mot referensnyckeln. Minimum, mittpunkt, maximum, N2-exemplet, omkastade ID-par, null, utelämning, fel datatyp, fel version, dubblett och okänt ID ingick. |
| Riktade tester | 63 av 63 godkända i slutlig sekventiell körning, inklusive gemensam statistik, Edge-paket, äldre läsare, betalning, rättigheter och återställning. |
| Typkontroll och lint | Projektets TypeScript samt ESLint på berörda filer godkändes. |
| Bygge | Next med webpack kompilerade och genererade 204 statiska sidor i en separat lokal kopia. Första försöket stoppades av saknade företagsuppgifter för en annan sida. Endast lokala, fiktiva värden för de två juridiska textfälten användes vid omkörningen. Bygget bevarar produktionsgrinden. Den nya sidan provades i utvecklingsläge. |
| Lokal webbläsare | Chrome och Edge i mobil emulering genomförde 120 frågor med hopp, ändring, tangentbord, återställning, resultat, PNG och radering. Landningssida, test och exempelrapport kontrollerades vid 320, 360, 390, 428, 768 och 1280 px. Inget horisontellt överflöde i provet. Även visuell kontroll vid 375, 390, 1080 och 1440 px. WebKit kunde inte starta i Windows. Ingen fysisk enhet eller skärmläsare verifierad. |
| SEO | HTTP 200, en H1, canonical, Open Graph, PNG, strukturerad data och sekundär knapp i serverns HTML. Testet gav noindex och nofollow. |
| PDF | Variation, kontrast och neutral gav 21 sidor vardera. Text från alla block återfanns i respektive PDF. Extraherade ord kontrollerades mot sidgränser. Omslag och urval av kapitel granskades visuellt. |
| Isolerat köp | Riktig kundhanterare med PGlite och testdubblar för Stripe, Auth, raderingsjournal och mejl. Fel pris, samtycke, ofullständigt test, förfalskad status, obetald session, fel gästbehörighet, annan kontoägare, tvist och återbetalning nekades. Ett sparat köp gick att läsa med försäljningen stängd. Manipulerad signatur nekades. Misslyckat leveransmejl gav återförsök och blockerade inte rapporten. |
| Browser med köp | Riktig betalvägg, kontrollerad omdirigering till simulerad Stripe, spärr före betalning, återöppning på Mina sidor, PDF och spärr efter återbetalning. Alla externa anrop avbröts eller besvarades lokalt, inklusive sidfotens statiska Stripe Climate-märke. |
| Statistik | PGlite provade tidigare migreringar och den nya begränsningen i minnet. De sex räknarna accepterades för Persona, nekades för IQ och oförändrad tidigare NPF-räknare fungerade. Ingen databas utanför testet ändrades. |

Vid en parallell omkörning fick det äldre testet för gästmejl ingen post i den simulerade utkorgen. Felet kunde inte upprepas vid den sekventiella körningen eller tre separata omkörningar av de två köpsviterna, 12 av 12 godkända varje gång. Orsaken är inte fastställd. Ingen skarp leverans, extern Supabase-miljö, faktisk Stripe-betalning eller verklig intäktsbokning ingick.

## Rapportgranskning

De tre profilerna beräknades från 120 syntetiska svar per profil. Precis samma beräkning används vid verifierade köp. Helheten kontrollerades maskinellt för avsnitt, fasettantal, skalgränser, reproducerbarhet, personalisering och textöverföring. Det ersätter inte redaktionell eller psykometrisk sakkunniggranskning.

| Profil | Kontroll av innehållet |
| --- | --- |
| Variation | O4 och C2 ger utrymme för förändring med bibehållen struktur. E3 och C6 kan båda vara tydliga. Hjälpsamhet och försiktig tillit hålls isär. |
| Kontrast | De speglade fasetterna ger råd om bevarade rutiner, synligt arbetsmaterial och att uppmärksamma irritation. Samma par ger andra förslag. |
| Mittpunkt | 50 på alla skalor, utan tillskrivna huvudstyrkor. Öppna frågor och tydligt villkorade exempel används. |

## Reproducera

Installera inga nya körberoenden. I den här arbetskopian återanvändes projektets installerade paket och Playwright från en separat lokal verktygsmiljö. Från projektroten kan följande köras i PowerShell.

```powershell
node --require ./tests/persona/network-guard.cjs --test --test-concurrency=1 tests/persona/ipip/*.test.cjs tests/persona/integration-v61.test.cjs tests/persona/checkout.test.cjs app/persona/test/flow.test.cjs scripts/build-customer-edge.test.cjs app/api/intern-statistik/route.test.cjs
node node_modules/typescript/bin/tsc --noEmit
node scripts/build-customer-edge.cjs
node tests/persona/ipip/browser.cjs
node tests/persona/ipip/browser.cjs --edge
```

Webbläsarproven använder en isolerad utvecklingsserver på 127.0.0.1 port 3182. Playwright behöver vara tillgängligt för Node. Sätt `PERSONA_EXPORT_SAMPLES` till `1` vid rapporttestet om nya lokala PDF- och JSON-prov önskas i `.private`.

För det separata köpprovet använd en tillfällig källkopia utan miljöfiler på port 3183. Aktivera bara de lokala flaggorna `NEXT_PUBLIC_DIRECT_TEST_ACCOUNTS_ENABLED` och `ACCOUNT_DIRECT_PORTAL_ENABLED`. Använd fixture-värden för `NEXT_PUBLIC_SUPABASE_URL` från `tests/persona/runtime.cjs` och ett tillfälligt slumpvärde för det publika klientfältet. Öppna enbart via `node --require ./tests/persona/network-guard.cjs tests/persona/ipip/checkout-browser.cjs`. Programmet fångar nätverksanrop innan navigation. Stäng den tillfälliga servern efter provet. Inga kunduppgifter eller produktionsinställningar behövs.

## Bred regression

Projektets `node scripts/test-persona-release.cjs` körde 192 delkommandon under utvecklingen. Den första körningen fick 162 godkända. Av de 30 övriga avsåg två sidans nya komponentimport och React-lint. Båda korrigerades och kördes om utan fel. Resterande 27 delkommandon plus global lint misslyckades även med kod exporterad från kontrollpunkten. Global lint gav där och i den nya koden samma 22 fel och 32 varningar efter att tillfälliga provfiler flyttats ut ur projektet. En ny full körning av samtliga 192 efter sista rättningen har inte gjorts.

De kvarstående kontrollerna omfattar bland annat historiska filhashar, gamla pris- och behörighetsantaganden, saknad separat PostgreSQL-konfiguration, äldre React-mockar och publiceringskontroller. De har inte ändrats inom detta arbete. Resultatet visar vilka fel som också finns på kontrollpunkten, inte att hela webbplatsen är felfri.

<details><summary>27 delkommandon som även misslyckades på kontrollpunkten</summary>

- `persona-stage2`
- `app/_components/PaywallCheckoutCTA.test.cjs`
- `app/_lib/audhdRecoveryDb.postgres.test.cjs`
- `app/_lib/testAccounts/checkout-operations.test.cjs`
- `app/_lib/testAccounts/core.test.cjs`
- `app/_lib/testAccounts/http.test.cjs`
- `app/_lib/testAccounts/stage2-http-ui.test.cjs`
- `app/_lib/testAccounts/stage3-http-ui.test.cjs`
- `app/_lib/testAccounts/stage4-flow.test.cjs`
- `app/_lib/testAccounts/stage4-http-ui.test.cjs`
- `app/_lib/testAccounts/stage4-parity.test.cjs`
- `app/_lib/testAccounts/stage5-http-ui.test.cjs`
- `app/_lib/testAccounts/stage6-http-ui.test.cjs`
- `app/_lib/testAccounts/stage7-client.test.cjs`
- `app/_lib/testAccounts/stage7-http-ui.test.cjs`
- `app/_lib/testAccounts/stage7-parity.test.cjs`
- `scripts/adhd-deluxe-scope.test.cjs`
- `scripts/audhd-cluster.test.cjs`
- `scripts/disabled-release-preservation.test.cjs`
- `scripts/maintenance-scope.test.cjs`
- `tests/persona/config.test.cjs`
- `tests/persona/content-v6.test.cjs`
- `tests/persona/editorial-v61.test.cjs`
- `tests/persona/factual-v61.test.cjs`
- `tests/persona/paywall.test.cjs`
- `tests/persona/storage-v61.test.cjs`
- `vercel-cron.test.cjs`

</details>
