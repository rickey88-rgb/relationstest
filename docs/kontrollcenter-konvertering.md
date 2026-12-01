# Konverteringsmätning i Kontrollcentret

Kontrollcentret har dagsvisa försäljningsaggregat med verifierade betalningar per produkt och valuta. Besök och teststeg finns i en separat mätning med samtycke, rapportering för avslutade veckor och en bred indelning per marknad. Teststegen använder en tillfällig kod. De har inga produkt-, pris- eller betalningsnycklar. Stripe-pris kan verifieras i köpet. Visad betalvägg och visat pris kan inte härledas ur köpet.

## Mätetal och nämnare

| Del | Mått | Underlag |
|---|---|---|
| Översikt | Unika uppmätta besökare | Distinkta, samtyckta webbläsare under perioden. Samma person kan använda flera webbläsare och flera personer kan dela en. |
| Översikt | Besökarkonvertering, även per trafikkälla | Uppmätta webbläsare med minst ett verifierat och länkat köp inom en fastställd tid, delat med uppmätta berättigade webbläsare som kom in under samma period och källa. Källan tilldelas vid inträdet. |
| Översikt | Intäkt per besökare | Debiterat efter rabatt för länkade köp, delat med alla berättigade uppmätta webbläsare i samma urval. Visa belopp per valuta. |
| Per test | Landningsbesök, starter, slutföranden, betalväggsvisningar och checkouts | Räkna varje uppmätt steg en gång per testresa. Betalväggsvisning kräver faktisk synlighet. Checkout räknas vid bekräftad initiering när flödet ger det tekniska stödet. |
| Per test | Verifierade köp | Journalens köpantal visas som försäljningsfakta. För konvertering används enbart köp som verifierats och kunnat länkas till exakt en uppmätt resa. |
| Per test | Slutförandegrad | Uppmätta slutföranden bland samma uppmätta starter. |
| Per test | Betalväggskonvertering och checkoutkonvertering | Uppmätta resor med verifierat köp delat med resor med respektive observerad betalvägg eller checkout. |
| Per test | Total testkonvertering | Andel uppmätta landningsresor som ledde till verifierat köp. En separat andel kan följa teststart till köp. |
| Per test | Intäkt per start och betalväggsvisning | Debiterat efter rabatt för matchade resor delat med uppmätta starter respektive betalväggsvisningar inom samma urval. |

Datum för konverteringsgruppen grundas på när besöket eller testresan började, med svensk tid. Vänta ut samma konverteringsfönster för båda perioderna. Visa datum för säker täckning och redovisa okänd källa i egen kategori. Historik före mätstart, noll i nämnaren, omatchade köp och undertryckta små grupper behöver egna statusvärden. [Kontrollcentrets befintliga mätdefinitioner](kontrollcenter-forstapart.md)

## Minsta första version

1. Visa sortering och periodjämförelse för befintliga verifierade testköp. Filtrera på listprisversion när journalen har ett entydigt Stripe-pris som matchar produkt och valuta. Prisjämförelsen speglar verifierade köp vid respektive pris, utan slutsats om prisets effekt.
2. Pröva avgränsad mätning av unika webbläsare på en verifierat neutral yta med eget opt-in. Använd en slumpkod för just förstapartsstatistiken, tydligt avgränsad i tid. Räkna deduplicerat i hela urvalet. Summera aldrig dagsunika för en längre period. Vid kort lagring av koden måste rapporten ange vilka datumintervall som har ett giltigt unikmått.
3. Pröva en namngiven testresa först efter dokumenterad bedömning per produkt. Starta försöket i en testmiljö med syntetiska resor. En separat kortlivad slumpkod och en fast, i förväg definierad version kan räcka för att förflytta ett försök mellan steg. Versionen av erbjudandet och betalväggen ska vara oberoende av svar och resultat. Om betalväggen bara visas för ett visst utfall måste betydelsen av händelsen bedömas separat. Råa webbadresser, IP-adresser, svar, resultat och diagnosindikatorer får inte ingå i mätdata.
4. För ett verifierat köp kan en serverinitierad checkout tillfälligt kopplas till mätresan genom en separat, begränsad tabell med envägsnycklar. Matcha mot journalen först efter verifierad betalning. Validera produkt och valuta, gör kopplingen unik per betalning, kontrollera utgångstid och aktuellt val vid nästa händelse och gallra kopplingen efter den fastställda uppföljningstiden. Länken behöver fungera även utan tacksida. Statiska betalningslänkar utan säker mätkoppling bidrar till journalen. Kontrollera återkallelse, sena webhooks, samtidiga anrop och återbetalningar innan måttet visas.
5. Publicera fasta privata aggregat med skydd för små grupper och differenser mellan överlappande urval. Datum kan väljas fritt i gränssnittet där underlaget har täckning. Skärningar som kan röja små grupper, exempelvis ett test gånger kanal, offertvariant och dag, kan behöva grövre intervall. Redovisa saknad täckning för båda perioderna. En periodjämförelse kan visa ett samband. En effektuppskattning behöver ett på förhand planerat kontrollerat försök.

Testprodukt, betalvägg och köpsamband kan tillsammans avslöja känsliga uppgifter även när rapporten blir aggregerad. Dokumentera den rättsliga grunden och bedöm om artikel 9 och en konsekvensbedömning gäller innan verkliga uppgifter behandlas. Ytterligare samtycke behöver vara separat, uttryckligt där artikel 9 kräver det, frivilligt och möjligt att återkalla. Befintlig teståtkomst och betalning ska fungera vid avslag. [IMY om behandling av känsliga personuppgifter](https://www.imy.se/verksamhet/dataskydd/det-har-galler-enligt-gdpr/introduktion-till-gdpr/personuppgifter/kansliga-personuppgifter/nar-far-ni-behandla-kansliga-personuppgifter/) · [IMY om konsekvensbedömning vid samtycke](https://www.imy.se/vanliga-fragor-och-svar/kan-man-behova-genomfora-en-konsekvensbedomning-trots-att-de-registrerade-har-lamnat-samtycke-till-att-deras-personuppgifter-behandlas/) · [PTS om samtycke till kakor](https://pts.se/internet-och-telefoni/kakor-cookies)

## GA4

Den separata testegendomen har ett syntetiskt webbflöde med förbättrad mätning avstängd, inga kopplade webbplatstaggar och inga Ads-länkar. Google kräver bekräftelse om användarinformation och samtycke innan en ny Measurement Protocol-hemlighet kan skapas. Bekräftelsen har inte lämnats och egendomen har ingen produktionskoppling.

En isolerad provkörning behöver visa faktiska mottagna händelser för högst neutrala sidkategorier och kontrollera att avslag, återkallelse, privata sidor och steg till checkout saknar Google-trafik. För serveröverföring krävs egen extern opt-in och en fast, validerad nyttolast. Google får ingen rå webb- eller hänvisningsadress, inga klick-ID:n och inga test-, produkt- eller betalningshändelser. Kanalstatistiken i GA4 får en egen definition och egen population. [Googles mätprotokoll](https://developers.google.com/analytics/devguides/collection/protocol/ga4) · [Googles kontroll av händelser](https://developers.google.com/analytics/devguides/collection/protocol/ga4/validating-events)
