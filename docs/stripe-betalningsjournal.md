# Stripe-verifierad betalningsjournal

Den här etappen läser Stripe Checkout och fyller en separat intern journal. En rad motsvarar en betalning som Stripe har bekräftat som genomförd och debiterad. Den schemalagda avstämningen körs dagligen kl. 04.00 UTC och överlappar tre dygn för att fånga försenade köp, återbetalningar, tvister och tillfälliga avbrott. Direktköp syns i journalen efter en lyckad avstämning, även om kunden aldrig öppnade tacksidan.

Jobbet är frikopplat från betalning, upplåsning av rapporter, bokleverans och GA4. Den nya databastabellen innehåller Stripe-ID:n, produktnyckel, datum, belopp, valuta och ekonomiska justeringar. Testresultat, svar, e-post, GA4-ID:n och Stripe-metadata lagras aldrig i journalen. Kombinationen produkt och order-ID kan vara känslig. Begränsa åtkomsten till ekonomifunktionen och ge en framtida dashboard aggregerade värden där orderdetaljer saknar syfte.

## Lokalt test

```powershell
node app/api/cron/stripe-payment-journal/route.test.cjs
```

Den riktiga Stripe-klienten anropar i standardläget en lokal HTTP-tjänst med syntetiska Stripe-svar. Testet kör SQL-migreringarna i en isolerad PostgreSQL-motor i minnet. Det kontrollerar läsläge, bekräftad debitering, samtidiga återställningar, dubbletter, rabatt, försenat köp, återbetalning, tvist, åtkomstspärrar och avbruten avstämning. Alla testdata försvinner när processen avslutas.

## Ett riktigt Stripe-prov före publicering

1. Öppna en befintlig Stripe Sandbox. Genomför ett positivt engångsköp i Stripe Checkout med ett testkort och en neutral returadress. Spara Checkout Session-ID:t som börjar med `cs_test_`. Ett köp från det senaste dygnet räcker. [Stripes testkort](https://docs.stripe.com/testing).
2. Lägg en begränsad läsnyckel från samma Sandbox i den lokala processens `STRIPE_PAYMENT_JOURNAL_KEY`. Testverktyget kan även använda en befintlig standardnyckel från Sandbox. Produktionsrouten kräver en separat begränsad nyckel. Sätt `STRIPE_JOURNAL_TEST_SESSION_ID` till Checkout Session-ID:t. Lägg hemligheter i en skyddad konfiguration. Sätt `STRIPE_PAYMENT_PRODUCT_MAP_JSON` med testets Price-ID och `STRIPE_JOURNAL_EXPECTED_PRODUCT` med produktnyckeln för att kontrollera produktmatchning. Sätt `STRIPE_JOURNAL_EXPECTED_REFUND_MINOR` för att kontrollera summan av genomförda återbetalningar för provordern.
3. Kör testet nedan. Det läser köp från Stripes riktiga test-API och använder samma databas i minnet som standardtestet. Det återställer den saknade posten två gånger samtidigt och verifierar sedan exakt en post, rätt debiterat belopp och rätt valuta. En separat Supabase-miljö behövs inte för detta prov.

```powershell
node app/api/cron/stripe-payment-journal/route.test.cjs --sandbox
```

Stripe-nyckeln behöver läsrätt för Checkout Sessions och deras line items, PaymentIntents, Events, Charges med expanderade Balance Transactions, Refunds och Disputes. De berörda resurserna ligger under `/v1/checkout/sessions`, `/v1/payment_intents`, `/v1/events`, `/v1/charges`, `/v1/balance_transactions`, `/v1/refunds` och `/v1/disputes`. [Stripes begränsade API-nycklar](https://docs.stripe.com/keys).

Två köp i den befintliga Sandbox-miljön verifierades mot Stripes API, ett självtestprov på 79 kr och ett bokprov på 149 kr. Båda använde en neutral returadress. En delåterbetalning på 19 kr kontrollerades separat från bruttobeloppet 228 kr. Läsningen av den tomma databasen hittade två saknade orderposter. Samtidiga återställningar och en upprepad körning lämnade två orderrader, noll saknade poster och noll avvikelser. Provet använde en isolerad lokal PostgreSQL-motor. Produktionsrollens anslutning och det schemalagda Vercel-anropet verifieras i nästa steg.

De tre befintliga regressionstesterna passerar lokalt. Mina sidor-testet använder komponentens props på samma sätt som React och täcker verifierad retur och rapportvisning för 15 självtest. Boktestet för Du tänker sönder dig själv provar de faktiska kontovägarna och gästvägarna var för sig. ADHD Deluxe-provet gör 207 kontroller med syntetiska filer när privata original saknas. Kör samma prov med `ADHD_PRIVATE_ASSETS` för att dessutom verifiera releasens privata original mot manifestet. För Du tänker sönder dig själv kan `OVERTHINKING_BOOK_TEST_PDF` användas för motsvarande kontroll av originalfilen.

## Produktionskontroller efter godkännande

1. **Lokal grind före publicering.** Kör Stripe-provet och de befintliga köptesterna. Verifiera kundflödena med jämförbara tester där lokal testdata redan saknas eller ett baslinjetest har gamla antaganden. Redovisa öppna avvikelser inför beslutet.
2. **Första fasen i befintliga Vercel och Supabase.** Efter godkännande, lägg till tabellen med den avgränsade migreringen. Skapa en separat Supabase-roll med enbart läsrätt till journalen och sätt läget till `audit`. Koden kräver att RLS gäller för rollen och att rollen saknar skrivrättigheter på journalen. Bekräfta TLS, databasen, rollens behörigheter och Stripe-nyckelns läsrättigheter i den faktiska körmiljön. Befintliga Vercel Cron-anrop använder `CRON_SECRET`. Verifiera att det nya jobbet utlöses som planerat och att de tre befintliga jobben finns kvar. [Vercel Cron Jobs](https://vercel.com/docs/cron-jobs).
3. **Kontrollera täckningen i läsläge.** Jämför ett identiskt intervall och samma valutor mot lyckade Stripe Checkout-debiteringar. Det ska omfatta minst ett självtest och ett bokköp. Matcha `paidInWindow` och `paidInWindowTotalsMinor` och granska okända produkter, betalningar utan tidsstämpel och betalningar utanför Checkout. En komplett körning ska ha `failed=0` och `truncated=false`. Bekräfta att loggar och larm fångar fel, ofullständiga körningar och uteblivna körningar. I en tom journal är saknade rader förväntade i detta läge.
4. **Aktivera skrivning efter separat godkännande.** Ge rollen `INSERT` och `UPDATE` på journalen och ändra läget till `repair`. Kör ett avgränsat intervall två gånger. Nästa läsning av samma intervall ska ge `missing=0` och `differences=0` med oförändrat antal orderrader och samma kanoniska totalsummor. Kontrollera att rapportupplåsning och bokleverans fungerar via de befintliga flödena.

| Servervariabel | Värde i produktionsprojektet |
|---|---|
| `CRON_SECRET` | Vercels befintliga hemlighet för schemalagda anrop. |
| `STRIPE_PAYMENT_JOURNAL_MODE` | `audit` under jämförelsen och `repair` efter godkännande. Standardvärdet är `disabled`. |
| `STRIPE_PAYMENT_JOURNAL_KEY` | En separat Stripe-nyckel som börjar med `rk_live_` och har enbart rättigheterna ovan. |
| `STRIPE_PAYMENT_JOURNAL_DATABASE_URL` | Supabase Postgres-anslutning med en egen journalroll. Den delade poolern använder `ROLL.PROJEKTREF` som användarnamn och port 6543 för transaktionsläge. |
| `STRIPE_PAYMENT_JOURNAL_DATABASE_CA` | Supabases CA-certifikat i PEM-format om anslutningen behöver en egen betrodd CA. TLS och värdnamnsverifiering är aktiverade. |
| `STRIPE_PAYMENT_PRODUCT_MAP_JSON` | Befintlig produktkarta i Vercel. Stäm av att historiska och aktiva Price-ID:n täcks. |

Inga testvärden för juridiksidan behövs i Vercel. Vid lokalt bygge sätts eventuella syntetiska juridikvärden endast i processmiljön. [Supabase-anslutningar](https://supabase.com/docs/guides/database/connecting-to-postgres) · [Supabase TLS](https://supabase.com/docs/guides/platform/ssl-enforcement).

Exempel för en administratör i befintligt Supabase-projekt efter godkänd migrering. Sätt lösenordet separat via en säker administratörsanslutning och kontrollera att rollen saknar rättigheter till kundflödets tabeller.

```sql
create role rv_stripe_journal with login;
grant usage on schema public to rv_stripe_journal;
grant select on public.stripe_verified_payments to rv_stripe_journal;
create policy stripe_journal_live on public.stripe_verified_payments
  to rv_stripe_journal using (livemode) with check (livemode);
```

När skrivläget har godkänts tillkommer följande behörigheter.

```sql
grant insert, update on public.stripe_verified_payments to rv_stripe_journal;
```

Vid ett omedelbart skrivstopp återkallas samma behörigheter.

```sql
revoke insert, update on public.stripe_verified_payments from rv_stripe_journal;
```

Autentiserade anrop till `/api/cron/stripe-payment-journal` kan avgränsas med `from` och `until` som UTC-tidsstämplar i sekunder, från inklusive och till exklusive. Ett manuellt fönster jämförs i läsläge som standard. `repair=1` kräver att servern redan står i `repair`. `repair=0` väljer läsläge även när skrivning är tillåten. Använd kortare fönster om avstämningen når gränsen. Uppföljning av historik utanför 29 dagar kräver separat avstämning eftersom Stripe Events API exponeras upp till 30 dagar tillbaka. [Stripe Events API](https://docs.stripe.com/api/events/list).

## Underlag för en senare intern dashboard

| Underlag | Mått |
|---|---|
| `stripe_verified_payments` | Orderantal per unikt PaymentIntent, köpta produkter, faktiskt debiterat bruttobelopp per valuta, Checkout skapad, betalningstid och tidskälla. Filtrera på `livemode=true`. En order utan produktmatch visas som `unmapped`. |
| `stripe_verified_payment_adjustments` | Återbetalnings- och tvistbelopp per valuta, status och Stripes tidpunkt för justeringen. Summera lyckade återbetalningar separat från tvister. |
| Avstämningens körresultat | Täckning per fönster, saknade eller avvikande poster, motläsningsfel samt köp utan produktmatch eller tidpunkt. |

Besök, teststarter, slutförda test, avbrutna köp och trafikkälla kräver ett separat mätunderlag. Stripe-avgifter och faktiska utbetalningar kräver underlag från Stripe Balance och Payouts. GA4, samtyckestester och integritetsbedömning för extern mätning tillhör en separat etapp.

Exempel på daglig försäljning per produkt och valuta i svensk tid. Order utan betalningstid redovisas som en separat datakvalitetsavvikelse. Visa återbetalningar på den dag Stripe registrerade justeringen via `stripe_created_at`.

```sql
select (paid_at at time zone 'Europe/Stockholm')::date as day,
       product_key, currency, count(*) as paid_orders, sum(amount_minor) as gross_minor
from public.stripe_verified_payments
where livemode and paid_at is not null
group by 1, 2, 3;
```
