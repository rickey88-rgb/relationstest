# Lokal granskning av NPF-sidorna

Starta med `NEXT_PUBLIC_NPF_LOCAL_PREVIEW=true` och `NEXT_PUBLIC_DIRECT_TEST_ACCOUNTS_ENABLED=false` på den lokala utvecklingsservern. Öppna `?preview=result` på ADHD-, autism- eller AuDHD-testet, även på norska. Det visar grundresultatet och premiumerbjudandet med syntetiska svar. Förhandsvisningen sparar inga exempelresultat, skickar ingen teststatistik och startar ingen betalning. Parametern har ingen funktion i ett produktionsbygge.

## Pris och rapportåtkomst

Den 26 november 2026 kontrollerades de två befintliga priserna och betalningslänkarna via skrivskyddade GET-anrop i Stripe Workbench. Båda priserna är aktiva i live-läge, avser exakt 79 SEK som engångsbetalning och tillhör respektive produkt. Varje länk har en produktrad med rätt Price ID, saknar rabattkod och återvänder till motsvarande test. [Verifierade Stripe-ID:n](../deploy/pricing79.json)

Mina sidor verifierar den sparade kopplingen mellan köp och Stripe-session. Det ursprungliga priset på 39 kr verifieras som 39 kr, även när nya köp kostar 79 kr. De äldre betalningslänkarnas webbläsarretur för ADHD och autism bygger fortfarande på lokal upplåsning. Verifiera vilket checkoutflöde respektive test använder före produktionssättning. Svenska AuDHD kostar fortsatt 79 kr och norska AuDHD fortsatt 199 NOK.

## Vid ett framtida separat lanseringsgodkännande

1. Samordna webbversionen med `customer-tests` i Supabase. Webbplatsen kontrollerar beloppet som backend rapporterar. Kassan avvisar en begäran när beloppet i webbläsaren och på servern skiljer sig.
2. Kontrollera `TEST_ACCOUNTS_ADHD_PRICE_ID` och `TEST_ACCOUNTS_AUTISM_PRICE_ID` mot de verifierade 79-kronorspriserna. Behåll gamla och nya Price- och Payment Link-ID:n i respektive produkts tillåtna lista i `STRIPE_PAYMENT_PRODUCT_MAP_JSON`. Befintligt innehåll i den listan gick inte att läsa ut i denna granskning.
3. Kör `202612100001_controlcenter_npf_freemium.sql` före webbpubliceringen. Med `NEXT_PUBLIC_RV_FIRST_PARTY_ANALYTICS=1`, fungerande skrivrollen för förstapartsstatistik och uttryckligt samtycke skickas teststarter, slutföranden, visade gratisresultat, premiumerbjudanden och kassasteg till `/api/intern-statistik`. Anropen innehåller endast händelsetyp och produktkod. Kontrollcentret visar veckogrupper först från tio händelser per steg. Stripe-journalen redovisar verifierade köp. GA4 tar inte emot NPF-händelser.
4. Verifiera varje landningssida och hela gratisflödet, kassan med totalpris inklusive eventuell moms, betalningsjournalen och tidigare rapportåtkomster i rätt miljö. Verifiera även samtycke, ett godkänt anrop till förstapartsstatistiken och frånvaro av anrop till Google från test- och resultatvyer. Ett fullständigt liveköp ingår inte i den lokala granskningen.
