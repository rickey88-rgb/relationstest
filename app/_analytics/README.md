# Extern statistik för Relationsvarning

Den tidigare Google-taggen är avstängd i appen. Dess händelser och dimensioner beskriver historisk mätning. Stripe-journalen är källan till order, debiterade belopp, valutor, återbetalningar och tvister.

| Fält | Hantering i en eventuellt aktiverad, avgränsad GA4-tagg |
|---|---|
| `page_view`, `page_path`, `page_title`, `page_location` | Manuell sidvisning med fasta titlar och sökvägar för `/`, `/bocker` och `/no`. |
| `utm_source`, `utm_medium` | Ett begränsat antal fördefinierade värden. Fri kampanjtext, övriga URL-parametrar och fragment utesluts. |
| `page_referrer`, `ignore_referrer` | Extern origin utan sökväg eller parametrar. Stripe Checkout och Stripe Payment Links ignoreras. |
| Övriga händelser och fält | Uteslutna. Det gäller test- och resultatdata, sessioner från Checkout, köpidentifierare, belopp, valutor, produktnamn, verktygsanvändning och formulär. |

Google kan själv härleda enheter, ungefärlig geografi och sessionsuppgifter när en tagg laddas. En framtida aktivering kräver en separat verifierad GA4-tagg, ett nytt aktivt samtycke, avstängd förbättrad mätning och bekräftade gränser för vad Google faktiskt tar emot. Annonseringssignaler och Google Ads är avstängda inom den här omfattningen. Äldre identifierare och samtyckesval rensas lokalt.

Se [underlaget för integritetsdrift](../../docs/kontrollcenter-integritet.md) för driftordning, Google Ads och verifiering. För externa händelser från före ändringen, se historiska rapporter och den tidigare versionen av detta dokument i Git.
