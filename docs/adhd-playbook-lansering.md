# ADHD PLAYBOOK • Granskningsrapport

[Öppna landningssidan lokalt](http://127.0.0.1:3147/adhd-playbook) · [Startsidan](http://127.0.0.1:3147/) · [Böcker](http://127.0.0.1:3147/bocker)

**Ingen publicering har skett.** Förhandsvisningen kör webbplatsens produktionsbygge lokalt med avstängd kassa. Inga nya Stripe-objekt, externa utskick, uppladdningar eller ändringar i produktionsdatabasen har gjorts. Den lokala sajten har tillfälliga uppgifter på sidan för juridisk information.

Om servern har stängts kan förhandsvisningen startas om i projektmappen med `node scripts/preview-adhd-playbook.cjs`. Bilder för samtliga testade bredder finns i `output/adhd-playbook-preview`.

## Det som finns på plats

- Landningssida med bokens illustrationer, typsnitt, fyra produktbilder, 12 kapitel, 30-dagarsprogram, FAQ, köpvillkor och information om medicinska begränsningar. Priset är 199 kr inklusive tillämplig moms som engångsköp.
- Sex bläddringsbara bilder från originalets sidor 4, 9, 23, 38, 51 och 90. Formulären hör till den köpta PDF-filen. Originalet ligger oförändrat i `output/pdf/adhd-playbook/ADHD-Playbook.pdf`. Git och Vercel har fått undantag för leveranspaketet.
- Genvägen Böcker på fjärde plats samt en nyhetsmarkering och första placeringen på boksidan. Den lokala fjärde länken var Relationstester. Länken Utforska fler tester finns kvar. Inga ändringar i Personas produktsidor, betalning eller SEO.
- Unik metadata, canonical, Open Graph, Product och Offer, sitemap samt en oindexerad tacksida. Tillgängligheten i Offer följer kassans konfiguration.
- Serverkontroller av pris, produkt, betalningsläge, medgivande, skattestatus, belopp, valuta, antal, genomförd debitering, återbetalning och tvist. PDF-filens storlek och SHA-256 verifieras före ny checkout. Tacksida, mejllänk och bibliotek kontrollerar åtkomsten innan en privat nedladdningslänk utfärdas för 180 sekunder. En redan utfärdad länk kan fortsätta fungera tills den löper ut.
- Samma Checkout Session används vid återbesök när pris och medgivanden stämmer. Betalningsjournalen använder sessionens id för att undvika dubbla köp. Leveransjournalen låser en rad per session och använder en stabil idempotensnyckel hos Resend. Vid osäker leverans efter 23 timmar behövs manuell kontroll. Mejllänken gäller i 30 dagar.
- Köpvillkor och uttryckligt medgivande ingår i avtalsbekräftelsen. Funktionen för att ångra köpet skickar ett meddelande till support och returnerar ett tidsstämplat mottagningsbevis som textfil. Support bedömer rätten till återbetalning. Formuläret går bara att använda i produktion.

## Genomförda kontroller

| Kontroll | Resultat |
| --- | --- |
| TypeScript, Next.js-produktionsbygge, riktad ESLint | Godkända. Fyra befintliga varningar om oanvända parametrar i testEvents.ts kvarstår. Gamla exporter i output undantas från kompileringen. |
| Automatiska tester | 70 godkända, varav 18 Persona-domäntester med projektets nätverksspärr. Täcker även andra böcker, leverans, webhook, statistik och ny kod. |
| Chrome vid 320, 375, 390, 430 och 1440 px | Ingen horisontell överströmning, inga upptäckta bildfel eller JavaScript-fel. Köpdialog, övriga köpknappar, mobilfält, bläddring och zoom fungerade. |
| Tillgänglighet | Inga automatiska axe-anmärkningar i huvudytan vid 320 och 1440 px enligt de körda WCAG 2.0/2.1 A/AA-reglerna. Dialoger stängdes med Escape. Ingen fullständig manuell tillgänglighetsrevision. |
| Mobil laddning | Omslagsbild cirka 53 KiB på en 390 px bred skärm. En lokal sidladdning tog 284 ms. Detta är inte ett mått från mobilnät eller TikToks inbyggda webbläsare. |
| Navigering och skydd | Startsida → Böcker → ADHD PLAYBOOK fungerade. Offentlig PDF-adress gav 404. Skyddad gästhämtning utan köp gav 401. Avstängd kassa gav 503. Sitemap och OG-bild svarade med 200. |
| Analys | Webbläsartest med samtycke gav en produktvisning och ett köpklick trots två öppningar. Återkallat eller saknat samtycke tillåter inte koppling av kampanj till köp. Migreringen testades lokalt med PGlite. |
| Simulerat köp | Test med originalfilen, simulerade Stripe-, lagrings- och mejltjänster samt lokal databas. Dubblett gav ett mejl. Kontrollerad omdirigering till tidsbegränsad länk. Manipulerad länk, obetald order, fel antal och återbetald order nekades. |
| Extern köpresa | Återstår. Ingen riktig Stripe-testsession, leverans till inkorg, extern databasskrivning eller hämtning från driftlagret har verifierats. |

## Konfiguration som krävs för ett riktigt test

Lokalt saknades följande tjänstekonfiguration. Värden i den befintliga produktionsmiljön har inte hämtats. Lägg dem i avsedd miljöhanterare. Använd separata testresurser så att befintliga produkters betalningar lämnas orörda.

1. Använd en separat HTTPS-testmiljö med `AUTH_SITE_URL` satt till dess exakta ursprung, `VERCEL_ENV=preview` och `OVERTHINKING_BOOK_STRIPE_TEST_MODE=true`. Produktion kräver produktionsdomänen, Vercels produktionsläge och avslaget testläge.
2. Stripe behöver en separat aktiv produkt och ett aktivt engångspris för 19 900 öre i SEK med inkluderad skatt. Ange `ADHD_PLAYBOOK_PRODUCT_ID` och `ADHD_PLAYBOOK_PRICE_ID`. Bevara `STRIPE_PAYMENT_PRODUCT_MAP_JSON` för övriga produkter. Den måste vara konfigurerad även i test. Priset läggs till automatiskt i produktkartan.
3. Konfigurera `STRIPE_SECRET_KEY` för test med behörighet att läsa priser, sessioner, rader, betalningar och debiteringar samt skapa och stänga Checkout-sessioner. Testkontot behöver Stripe Tax och rätt skattekod för produkten. Koppla `STRIPE_WEBHOOK_SECRET` till `/api/stripe/webhook` för `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed` och `checkout.session.expired`.
4. Använd `NEXT_PUBLIC_SUPABASE_URL` och `OVERTHINKING_BOOK_STORAGE_SECRET_KEY`. Lägg exakt original-PDF på `overthinking-book-private/v1/ADHD-Playbook.pdf` som `application/pdf`, 9 528 109 byte. Kontrollera att behållaren är privat och att inga publika läsregler finns. Verifiera att anonym direktläsning nekas.
5. Konfigurera `DATABASE_URL` med befintliga tabeller för Stripe-journal, `book_email_deliveries` och `newsletter_rate_limits`. Den sista används för att begränsa ångermeddelanden. Ange `BOOK_ACCESS_TOKEN_SECRET` med minst 32 tecken, `BOOK_DELIVERY_START_AT` i Unixsekunder före testköpet, `RESEND_API_KEY` och verifierad `AUDHD_RECOVERY_EMAIL_FROM`. Det befintliga kontosystemet måste vara aktivt för återhämtning via Mitt bibliotek.
6. Verifiera `LEGAL_RESPONSIBLE_NAME`, `LEGAL_BUSINESS_ADDRESS`, övriga tillämpliga säljaruppgifter och att supportadressen kan ta emot ärenden. Sätt `ADHD_PLAYBOOK_CHECKOUT_ENABLED=true` endast i den avsedda testmiljön för kassaprovet.
7. Analys kräver `NEXT_PUBLIC_RV_FIRST_PARTY_ANALYTICS=1`, `RV_FIRST_PARTY_DATABASE_URL` för den befintliga statistikrollen och vid behov `RV_FIRST_PARTY_DATABASE_CA`. Applicera `supabase/migrations/202612290001_adhd_playbook_metrics.sql` efter befintliga statistikmigreringar. Den tillåter det nya köpklicket och kassasteget. Verifierade köp kommer från betalningsjournalen, aldrig från en laddning av tacksidan.
8. För direkt TikTok-trafik kan `utm_source=tiktok` kombineras med `utm_medium=promote`, `organic`, `social`, `organic_social` eller `paid_social`. Ange tillåtna kampanjer i `NEXT_PUBLIC_RV_TRAFFIC_CAMPAIGNS`. Exempelvis kan objektet `{"key":"playbook01","channel":"tiktok_promote"}` läggas till den befintliga listan före bygge. Med både statistikval och ett särskilt frivilligt godkännande i köpdialogen skickas kanal och godkänd kampanj till Stripe som `rv_channel` och `rv_campaign`. Ingen rå frågesträng eller klickidentifierare skickas. Vägar via andra sidor och köp utan samtycke kan sakna kampanjkoppling.

## Inför godkännande

- Testa ett riktigt sandboxköp, en avbruten checkout och en återbetalning. Läs leveransmejlet, öppna länken i en annan webbläsare, kontrollera sparade formulärsvar i PDF-läsare, upprepa webhooken och kontrollera att samma köp bara registreras en gång. Verifiera att biblioteket fungerar med köparens bekräftade mejladress.
- [Skatteverket](https://www.skatteverket.se/foretagochorganisationer/moms/saljavarorochtjanster/momssatspavarorochtjanster.4.58d555751259e4d66168000409.html) anger 6 procent för elektroniska produkter jämförbara med tryckta publikationer. Bekräfta klassificeringen av just den interaktiva arbetsboken och säljarens registreringar innan Stripe Tax aktiveras för skarp försäljning. Priset är satt inklusive skatt. Ingen skattesats är hårdkodad.
- Kontrollera slutliga säljaruppgifter, avtalsbekräftelse och hantering av utebliven leverans mot [Konsumentverkets vägledning för digitalt innehåll](https://www.konsumentverket.se/marknadsratt-foretag/telekom-elektronik-och-digital-underhallning-regler-for-foretag/) och [2 kap. 10–11 §§ distansavtalslagen](https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/lag-200559-om-distansavtal-och-avtal-utanfor_sfs-2005-59/). Mottagningsbevis för frånträde ska lämnas utan dröjsmål där ångerrätt gäller.
- Lämna produktionen oförändrad tills landningssidan har granskats och lanseringen uttryckligen godkänts. Arbetsytan innehåller även andra pågående ändringar. Avgränsa leveransen till den granskade produktändringen.

## Produktionsförberedelser

Produktionsprodukten och engångspriset är skapade i Digital Services Stripe-konto. Vercels produktionsvariabler innehåller produkt- och prisidentifierarna, med kassan avstängd under verifiering. Kunden betalar 199 kr. Enligt verksamhetens besked att den inte är momsregistrerad tar Playbook-kassan inte ut moms. Övriga produkters skattelogik lämnas intakt.

Stripe-anslutningen listar i nuläget endast produktionskontot. Förhandsvisningsmiljön saknar Stripe-testnyckel, webhook-signatur, databas-, privatlagrings- och mejlbehörighet. Vercel CLI kan läsa de offentliga fälten men inte de känsliga värden som finns lagrade för produktion. Supabase-inloggning behövs för att hantera originalfilen. Fullständigt provköp och extern leverans återstår före publicering.

### Verifierad produktion 2026-12-30

- Stripe: aktiv produkt/aktiv engångspris 19 900 öre SEK, inklusive eventuell skatt; ingen moms tas ut enligt uppgiven momsstatus. Identifierarna är registrerade i Vercel; checkoutflaggan är false.
- Supabase: originalfilen uppladdad på v1/ADHD-Playbook.pdf. Databasmetadata bekräftar 9 528 109 byte, application/pdf och public=false. Anonym HTTP HEAD till den publika objektvägen gav 400.
- Statistik: befintlig produktbegränsning utökad med Playbook-stegen. Databasen bekräftar Playbook-, Persona- och IQ-regler samt leverans- och rate-limit-tabellerna.
- Produktionsbygge och 70 automatiska tester godkända efter momsanpassningen. En faktisk Stripe-testsession med extern mejl- och PDF-leverans återstår. Ingen produktionsrelease har aktiverats.
