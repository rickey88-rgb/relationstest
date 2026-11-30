# Kontrollcenter etapp 1

Kontrollcenter ligger på `/kontrollcenter`. Vyn hämtar summerade försäljningsuppgifter via en serverroute. Innan databasen läses måste Supabase bekräfta sessionen och användarens ID finnas i en separat serverbaserad administratörslista. En vanlig kundsession ger ingen åtkomst. Ingen känslig data ligger i det offentliga sidinnehållet. Sidan indexeras inte och API-svar får inte cachelagras.

## Produktionskonfiguration efter godkännande

1. Tillämpa `202611300003_controlcenter_sales_views.sql` i rätt Supabase-projekt. Rollen `rv_controlcenter_reader` skapas utan inloggning. Aktivera `LOGIN` och tilldela ett unikt lösenord via skyddad konfiguration. Bekräfta att den endast får läsa schemats aggregerade vyer och saknar direktåtkomst till journalrader, kundkonton, rapporter, leveranser och skrivning.
2. Lägg in `RV_CONTROLCENTER_DATABASE_URL` med den rollen, `RV_CONTROLCENTER_DATABASE_CA` för Supabase TLS och `RV_CONTROLCENTER_ADMIN_USER_IDS` med godkända befintliga Supabase Auth-UUID:n. Uppgifterna tillhör servermiljön. Kontoägaren loggar in via Mina sidor och öppnar Kontrollcenter i samma flik. Preview använder isolerade uppgifter eller tydligt markerad syntetisk data.
3. Verifiera 401 som utloggad, 403 för ett vanligt bekräftat konto och åtkomst för godkänd administratör. Kontrollera allhistorik, senaste dag samt två valfria perioder mot Stripe-journalen. Stäm av identiska belopp per valuta och säkra att den nya läsvyn aldrig läser eller ändrar kunduppgifter.

En order är en verifierad Stripe-betalning. Dag räknas i Europe/Stockholm. Debiterat är faktiskt belopp efter rabatt. Genomsnittligt ordervärde är debiterat delat med antalet order. Genomförda återbetalningar bokas på justeringsdagen i vyn. Prisändringar visas när journalen har verifierade köp med båda kända Stripe-prisversionerna. Visat datum betyder första verifierade köp med det nya priset i journalen. Journalens observationsstämpel är inte en realtidsmätning av betalningar.

Uppgifter om historisk trafikkälla är okända. Statistik från framtida godkända samtyckes- och funnelflöden får en egen yta och egna täckningsmått. Etapp 1 skapar inga nya beteende- eller kampanjhändelser.
