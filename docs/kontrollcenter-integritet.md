# Kontrollcenter etapp 0

Webbuppdateringen och Supabase Edge-funktionen stoppar den gamla köpstatistiken. Stripe, det befintliga orderregistret och betalningsjournalen fortsätter att verifiera betalningar. Äldre webbläsare och tidigare publicerade Edge-versioner kan få ett tomt 204-svar från det gamla reläet under övergången. Ingen data från reläet behandlas eller skickas vidare.

## Omfattning av Google-mätningen

| Fält eller flöde | Hantering i kandidatreleasen |
|---|---|
| Svar, poäng, resultatdimensioner, resultatanpassade rekommendationer, testnamn, försöks-ID och teststeg | Uteslutna från Google. De två resultatbaserade fälten tas även bort där de skapades. |
| Sidtitel och URL | Endast fast titel och sökväg för startsidorna och boköversikten. Rå query, fragment, konto-, test- och tackvägar utesluts. |
| Trafikkälla | Tillåtna värden för källa och medium. Referensen begränsas till extern origin. `checkout.stripe.com` och `buy.stripe.com` ignoreras i den nya taggen. |
| Checkout, köp och återbetalningar | Intern Stripe-verifierad försäljning. Ingen Google-identitet i nya berörda Checkout-flöden eller i ny köleverans. |
| Veckans bok, bokklick, gratisverktyg, formulär och delningar | Den gamla externa händelseserien pausas. |

Den delade produktionstaggen har destinationer i både GA4 och Google Ads. Kandidaten avvisar uttryckligen dess mät-ID. Utan en separat verifierad analytics-tagg skickas inga Google-händelser. `NEXT_PUBLIC_RV_SCOPED_GA4_TAG_ID` ska lämnas tom vid första driftsättning. En framtida aktivering kräver en GA4-egendom med en ensam analytics-destination, avstängd förbättrad mätning och avstängd annonsering, samt nätverksprov vid avslag, godkännande, återkallelse och klientnavigering från publik till privat sida. Den uppdaterade statistikinformationen använder en ny samtyckesversion.

## Läsgranskning av Google Ads den 30 november 2026

Kontot visade tre aktiva konverteringsåtgärder. Köpmålet är den primära GA4-importen `Relationsvarning (web) purchase` och ingår i standardmålet på kontonivå. Status var ”Väntar på konverteringar”. De två övriga aktiva åtgärderna är YouTube-prenumerationer och efterföljande YouTube-visningar, båda med samma status. Teststart, testprogress, testslut, betalvägg och gammal checkout låg bland de borttagna åtgärderna. Den gamla serverhändelsen `audhd_verified_purchase` är en annan händelse än `purchase` och fanns inte som aktiv import. Ett mottagningsprov av en tillåten köpåtgärd kvarstår tills en lämplig neutral testprodukt och isolerat annonsmål finns.

Kontrollera efter ett driftgodkännande vilka aktiva kampanjer som ärver köpmålet. Att pausa den delade taggen innebär att kampanjer inte får nya signaler via den gamla importen. Ändring av kampanjmål eller annonskonfiguration beslutas separat.

## Verifiering och åtgärder vid godkänd produktion

1. Publicera webbkandidaten först för att stoppa Google-taggen och gamla reläleveranser. Publicera den granskade Edge-funktionen med befintliga kundinställningar direkt därefter. Verifiera ett syntetiskt eller isolerat checkout- och bokprov och kontrollera att varken tagg, relä eller Stripe-metadata tar emot Google-ID:n för aktuella produkter.
2. Lägg till exakt `checkout.stripe.com` i Google-taggens lista över oönskade hänvisningar och behåll `buy.stripe.com`. Granska kvarvarande annonslänk och ändra anpassade annonser samt målinställningar först enligt godkänt driftbeslut. Förändringen avser kommande trafik. [Google om oönskade hänvisningar](https://support.google.com/analytics/answer/10327750)
3. Applikationens gamla leveranskvittens försökte nollställa två obligatoriska fält. Exakt SQL gav `23502` i isolerat PostgreSQL-prov. Alla 18 kvarvarande köposter gällde AuDHD och låg utanför Googles normala 72-timmarsfönster. De ska avslutas som stoppade och aldrig som levererade. Tillämpa den separata integritetsmigreringen efter att webb och Edge har slutat producera och återförsöka data. Påverkade identifierarvärden i databasen rensas utan att betalningsdata, rapporter eller befintliga leveransmarkeringar raderas. Inventera historisk Stripe-metadata och Google-data separat med ansvar för eventuell incidentbedömning och radering.
4. Den gamla `audhd_verified_purchase` är en hälsorelaterad produktkonvertering och får inte återaktiveras som annonsmål inom den godkända omfattningen. En statistikknapp ger inte samtycke till annonsering. Eventuell framtida produktmätning i Google Ads kräver en särskilt godkänd neutral produkt, godkänt ändamål och en isolerad kontroll av rätt konverteringsåtgärd. Mät transportvalidering, mottagning i GA4 och faktisk Ads-registrering var för sig. Ett lyckat HTTP-svar bevisar inte rapportmottagning. [Googles policy för kunddata](https://support.google.com/adspolicy/answer/7475709) · [Ads konverteringsstatus](https://support.google.com/google-ads/troubleshooter/13455130) · [Google Measurement Protocol](https://developers.google.com/analytics/devguides/collection/protocol/ga4/reference#transport)

Den första migreringen och ändringarna i Google och Supabase Edge kräver publiceringsgodkännande. Känsliga gamla payloads ska inte skickas igen vid återställning. Vid ett funktionsproblem används en korrigerad webbversion med Google-sändning fortsatt avstängd.
