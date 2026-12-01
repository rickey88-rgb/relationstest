# Hantering av autentiseringsuppgifter

- Håll nycklar utanför verktygsparametrar, terminalutskrifter, felmeddelanden och Git. Läs konfiguration genom att endast visa godkända fältnamn och resultat som lyckad eller misslyckad.
- Öppna aldrig en nyckelvy med ett verktyg som automatiskt återger sidans innehåll. På en redan öppen nyckelvy ska webbläsarkontroller endast läsa specifika etiketter eller räkna matchande element. Använd inga sidbilder, skärmbilder, fullständiga DOM-utdrag eller osanerade fel från sådana vyer.
- Mata in en hemlighet direkt i en godkänd hemlighetshanterare eller ett avsett lösenordsfält. I isolerade prov får värdet föras direkt till ett lokalt lösenordsfält över loopback utan att återges. Rapportera bara resultatet och avsluta processen när provet är färdigt.
