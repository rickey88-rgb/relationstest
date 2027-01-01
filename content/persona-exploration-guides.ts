import { knowledgeLinks as links, research, type KnowledgeGuide } from "./persona-big-five-factors";
import { explore } from "./persona-explore";

const published = "2027-01-02";
const fiveFactors = { href: "https://pubmed.ncbi.nlm.nih.gov/1635039/", label: "McCrae och John (1992) – femfaktormodellen och dess tillämpningar" };
const mbti = { href: "https://www.myersbriggs.org/my-mbti-personality-type/the-16-mbti-personality-types/", label: "Myers & Briggs Foundation – de fyra preferensparen och de 16 typerna" };
const disc = { href: "https://www.everythingdisc.com/what-is-disc/", label: "Everything DiSC – utgivarens beskrivning av de fyra stilarna" };
const insights = { href: "https://info.insights.com/discovery-four-colours", label: "Insights Discovery – utgivarens guide till färgerna" };
const observers = { href: "https://pubmed.ncbi.nlm.nih.gov/20085401/", label: "Vazire (2010) – vad vi själva och andra kan se av vår personlighet" };

export const types: KnowledgeGuide = {
  route: explore.types.href, published,
  title: "Personlighetstyper – hur många finns det och vad säger de?",
  h1: "Vad är en personlighetstyp?",
  description: "Varför ger ett test 16 personlighetstyper och ett annat fem skalor? Se hur samma person kan beskrivas med en typ, en stil eller en profil.",
  breadcrumb: "Personlighetstyper",
  intro: "En personlighetstyp är en kategori som samlar flera egenskaper under ett namn. Hur många typer det finns beror på vilken modell du använder. För att förstå ett testresultat behöver du veta hur grupperna har bildats och vad som faller bort i indelningen.",
  sections: [
    { title: "Finns det fyra, fem eller sexton typer?", items: [
      { label: "Fyra grundstilar", body: "Everything DiSC beskriver en blandning av fyra stilar. Två personer med samma mest framträdande stil kan ha olika kombinationer i övrigt." },
      { label: "Sexton typer", body: "MBTI kombinerar fyra par av preferenser. En bokstav från varje par ger en kod med fyra bokstäver. Det ger sexton möjliga kombinationer." },
      { label: "Fem dimensioner", body: "Big Five beskriver graden av fem olika drag hos varje person. Fem syftar på antalet skalor. Det finns ingen fast lista över hur många profiler man får ha." },
    ], links: [explore.colors, explore.models] },
    { title: "Vad händer när en skala delas i två?", paragraphs: [
      "Föreställ dig en övning där alla som vill gå ut minst tre kvällar i veckan kallas sociala. Den som väljer två kvällar och den som väljer tre hamnar i olika grupper. Samtidigt får den som väljer tre och den som väljer sju samma etikett.",
      "Det här är ett påhittat exempel på en gränsdragning. Du kan dessutom vilja gå ut varje kväll med en nära vän och ogärna träffa en hel grupp. Ordet social fångar bara en liten del av det du menar.",
    ], links: [explore.social, links.extraversion] },
    { title: "Vilken typ är jag om jag känner igen flera?", paragraphs: [
      "Börja med två beskrivningar som båda låter bekanta. Kanske är du den som tar ledningen i köket hemma men gärna följer någon annans plan på resan. Vad är annorlunda när du tar initiativ? Tänk på din erfarenhet, vilka som är där och hur viktigt utfallet är för dig.",
      "Prova att avsluta meningen ”Jag brukar ta ledningen när …”. En vän kan då fråga vad du behöver i en ny situation utan att först gissa vilken sorts människa du är.",
    ], links: [explore.traits] },
  ],
  related: [links.bigFive, explore.profile, explore.self],
  sources: [mbti, disc, fiveFactors, research.fleeson],
};

export const traits: KnowledgeGuide = {
  route: explore.traits.href, published,
  title: "Personlighetsdrag – exempel, vanor och förändring över tid",
  h1: "Personlighetsdrag med exempel från vardagen",
  description: "Lär dig skilja ett personlighetsdrag från en vana eller en tillfällig reaktion. Hitta mer precisa ord för dina egenskaper och se hur drag kan förändras.",
  breadcrumb: "Personlighetsdrag",
  intro: "Ett personlighetsdrag beskriver en återkommande tendens i hur du tänker, känner eller handlar. Nyfikenhet, noggrannhet och sällskaplighet är exempel. En enskild kväll då du knappt säger något räcker sällan för att avgöra hur sällskaplig du brukar vara.",
  sections: [
    { title: "Samma handling kan ha flera förklaringar", paragraphs: ["Du kommer först till ett möte. Vad kan det berätta om dig?"], items: [
      { label: "En vana", body: "Du tar alltid samma buss. Den råkar komma en kvart före mötet." },
      { label: "Ett tillfälligt tillstånd", body: "I dag är du nervös inför en presentation och vill hinna kontrollera tekniken." },
      { label: "Ett möjligt drag", body: "Du brukar skapa marginaler i många olika situationer, från resor till inlämningar. Det kan vara ett uttryck för samvetsgrannhet." },
    ], links: [links.samvetsgrannhet] },
    { title: "Ord som gör det lättare att beskriva sig själv", items: [
      { label: "Nyfiken", body: "Du tar reda på hur en ny granne odlar på sin balkong och provar själv. Vilka ämnen får dig att ställa en följdfråga?" },
      { label: "Eftertänksam", body: "Du vill hinna pröva flera möjliga följder innan du svarar. När hjälper det dig och när behöver du bestämma dig snabbare?" },
      { label: "Hjälpsam", body: "Du märker när en kollega behöver avlastning. Kan du fråga vad som behövs innan du erbjuder dig att ta över?" },
    ], links: [explore.strengths] },
    { title: "Kan personlighetsdrag förändras?", paragraphs: [
      "Ja. Fleesons vardagsstudier visade hur samma person kunde bete sig olika från stund till stund. En längre förändring är en annan fråga. Roberts och kollegor sammanställde studier som följt människor över tid och fann genomsnittliga förändringar i flera drag under livet. En sådan grupptrend förutsäger inte hur just du kommer att utvecklas.",
      "Om du vill undersöka en förändring, jämför liknande situationer. Hur tog du emot kritik på jobbet för ett år sedan och hur gör du nu? Skriv ned ett exempel som talar för förändring och ett som talar emot. Fundera på vad som har ändrats i omgivningen också.",
    ] },
  ],
  related: [links.bigFive, links.fasetter, explore.types, explore.profile, explore.self],
  sources: [fiveFactors, research.fleeson, research.roberts],
};

export const colors: KnowledgeGuide = {
  route: explore.colors.href, published,
  title: "Personlighetstest med färger – röd, gul, grön och blå",
  h1: "Vad betyder färgerna i ett personlighetstest?",
  description: "Vad menas med en röd, gul, grön eller blå personlighet? Läs hur Insights Discovery använder färger, hur DiSC skiljer sig och hur du kan prata om arbetssätt.",
  breadcrumb: "Personlighetstest med färger",
  intro: "Det finns ingen gemensam färgnyckel för personlighetstest. I Insights Discovery används rött för handlingskraft, gult för socialt engagemang, grönt för omtanke och blått för analys. Kontrollera vilket test du har gjort innan du tolkar din färg.",
  sections: [
    { title: "Fyra färger vid samma mötesbord", paragraphs: ["Insights beskriver en blandning av fyra färger hos varje person. Tänk dig att gruppen ska byta lokal med kort varsel. Så här kan de olika perspektiven låta i samma samtal."], items: [
      { label: "Röd – komma till beslut", body: "”Vilka två lokaler är lediga och vem kan boka före lunch?” Här ligger fokus på nästa handling." },
      { label: "Gul – få med andra", body: "”Ska vi ringa de andra grupperna och höra om någon vill dela lokal?” Kontakter kan ge nya möjligheter." },
      { label: "Grön – tänka på deltagarna", body: "”Hinner alla ta sig dit, och vem behöver vi höra av oss till först?” Här får förändringens följder för andra plats." },
      { label: "Blå – kontrollera förutsättningarna", body: "”Vad ingår i priset och hur många får vistas i lokalen?” Här granskas underlaget för beslutet." },
    ] },
    { title: "Är ett färgtest samma sak som DISC?", paragraphs: [
      "Fråga efter modellens namn. Everything DiSC använder bokstäverna D, i, S och C för dominans, inflytande, stabilitet och samvetsgrannhet. Utgivaren beskriver också kombinationer av stilar. Dess diagram har en annan färgsättning än Insights. Rött i det ena materialet kan alltså inte utan vidare översättas till en viss bokstav i det andra.",
      "Persona bygger på Big Five och har fem skalor. Du får varken en DiSC-stil, en MBTI-kod eller en färg i resultatet.",
    ], links: [explore.types, links.bigFive] },
    { title: "Hur använder jag färger utan att låsa fast någon?", paragraphs: [
      "Om en kollega säger ”jag är blå”, fråga vilken information personen vill ha inför ett beslut. Kanske räcker det att skicka pris och villkor dagen innan. Kom överens om när ni ska bestämma er och fråga efteråt om underlaget räckte.",
      "Vill du själv testa hur du föredrar att fatta beslut? Den korta profilen nedan ger exempel på arbetssätt i vardagen utan att tilldela dig en färg.",
    ], links: [explore.profile] },
  ],
  related: [explore.models, explore.jobs, explore.strengths],
  sources: [insights, disc, fiveFactors],
};

export const models: KnowledgeGuide = {
  route: explore.models.href, published,
  title: "MBTI eller Big Five – vilket personlighetstest passar dig?",
  h1: "MBTI eller Big Five?",
  description: "Jämför MBTI:s 16 typer med Big Fives fem dimensioner. Se vad bokstäverna betyder, varför profilerna skiljer sig och hur du väljer utifrån din fråga.",
  breadcrumb: "MBTI eller Big Five",
  intro: "Vill du ha en kort typbeskrivning med fyra bokstäver är det MBTI du tänker på. Vill du undersöka hur mycket du känner igen dig i flera drag, även när du hamnar mitt på en skala, passar en Big Five-profil bättre för den frågan.",
  sections: [
    { title: "Vad står de fyra bokstäverna i MBTI för?", paragraphs: ["Myers & Briggs Foundation beskriver fyra preferenspar. En kod som INFP anger en preferens ur varje par. Du kan enligt modellen använda båda sidor i ett par."], items: [
      { label: "E eller I", body: "Extraversion eller introversion. Vart riktar du helst uppmärksamheten, mot omvärlden eller din inre värld?" },
      { label: "S eller N", body: "Sinnesförnimmelse eller intuition. Fäster du dig först vid konkreta iakttagelser eller möjliga samband?" },
      { label: "T eller F", body: "Tanke eller känsla. Vad väger du först in i ett beslut, logiska principer eller värderingar och hänsyn till människor?" },
      { label: "J eller P", body: "Bedömning eller varseblivning. Föredrar du att komma till ett avgörande eller hålla möjligheter öppna i din omvärld?" },
    ] },
    { title: "Kan jag översätta min MBTI-kod till Big Five?", paragraphs: [
      "Det finns ingen entydig översättning. Även när namnen liknar varandra skiljer sig frågorna och hur svaren sammanfattas. Bokstaven I säger exempelvis inget exakt om var du skulle hamna på en extraversionsskala. Big Five har också en egen dimension för emotionell reaktivitet. Den går inte att läsa av som en bokstav i koden.",
      "Tänk dig två vänner som båda föredrar egen tid. Den ena leder gärna en stor diskussion på jobbet. Den andra vill hellre lämna skriftliga synpunkter. I en mer detaljerad dragprofil kan socialt initiativ och sällskaplighet synas var för sig.",
    ], links: [links.extraversion, links.neuroticism, links.fasetter] },
    { title: "Vilket test ska jag välja?", paragraphs: [
      "Om en kurs bygger på särskilda bokstavskoder, fråga kursledaren vilket instrument som används. För egen reflektion kan du i stället välja ett område du vill förstå, exempelvis hur du reagerar på högt tempo. Läs vilka frågor och delskalor instrumentet faktiskt innehåller.",
      "Skilj på forskningen om en modell och beläggen för den version du använder. Persona är en svensk arbetsöversättning av IPIP-NEO-120 inom Big Five. Det är ett annat instrument än MBTI och den svenska versionen är ännu inte validerad.",
    ], links: [links.metodik, explore.social] },
  ],
  related: [links.bigFive, explore.types, explore.colors, explore.jobs],
  sources: [mbti, fiveFactors, research.johnson, research.soto],
};

export const jobs: KnowledgeGuide = {
  route: explore.jobs.href, published,
  title: "Personlighetstest inför jobb – så kan du förbereda dig",
  h1: "Personlighetstest när du söker jobb",
  description: "Ska du göra ett personlighetstest i en rekrytering? Förbered exempel från arbetslivet, förstå instruktionerna och få frågor att ta med till återkopplingen.",
  breadcrumb: "Personlighetstest inför jobb",
  intro: "Börja med att läsa vilken situation du ska utgå från när du svarar. Om testet gäller ditt vanliga arbetssätt, tänk på flera arbetsdagar. Förbered gärna exempel på hur du samarbetar, prioriterar och hanterar förändringar.",
  sections: [
    { title: "Vad vill arbetsgivaren veta?", paragraphs: [
      "En rekryterare kan vilja undersöka hur du beskriver ditt sätt att arbeta. Den amerikanska personalmyndigheten OPM betonar kopplingen mellan testets egenskaper och arbetsuppgifterna i den aktuella rollen. Ett resultat blir lättare att diskutera om du får veta vilka situationer arbetsgivaren har i åtanke.",
      "Att själv rapportera att du trivs med högt tempo säger till exempel lite om hur du löser ett specifikt kundärende. Be om ett exempel på vilka krav som ställs och berätta hur du hanterat något liknande.",
    ] },
    { title: "Hur ska jag svara om det beror på situationen?", paragraphs: [
      "Följ instruktionen för just det test du har fått. Om frågan gäller hur du oftast arbetar, välj det svar som bäst beskriver ditt återkommande beteende. Spara nyansen till återkopplingen. Att gissa en idealprofil kan göra det svårt att förklara dina svar med verkliga exempel.",
    ], items: [
      { label: "”Jag planerar långt i förväg”", body: "Du kanske gör ett tydligt arbetsschema inför en leverans men byter ordning på uppgifter varje morgon. Beskriv vad du planerar och vad du låter vara flexibelt." },
      { label: "”Jag tar ofta ledningen”", body: "Du kanske fördelar arbetet när det blir kö men låter en erfaren kollega leda uppföljningen. Förklara vad som får dig att kliva fram eller lämna över." },
    ] },
    { title: "Tre frågor till rekryteraren", bullets: [
      "Vilka konkreta arbetsuppgifter är de här delarna av profilen kopplade till?",
      "Hur vägs testet ihop med intervjun, arbetsprovet och tidigare erfarenhet?",
      "Vem tar del av resultatet och får jag möjlighet att diskutera det?",
    ] },
    { title: "Kan jag öva gratis?", paragraphs: [
      "Du kan öva på att beskriva en styrka. Välj ett tillfälle då du gjorde skillnad för gruppen, berätta vad du gjorde och hur du vet att det hjälpte. Våra snabbtester och Persona är till för egen reflektion. De efterliknar inget rekryteringstest och bedömer inte om du passar för ett visst yrke.",
    ], links: [explore.strengths, explore.self] },
  ],
  related: [links.bigFive, links.samvetsgrannhet, explore.colors, explore.profile],
  sources: [
    { href: "https://www.opm.gov/policy-data-oversight/assessment-and-selection/other-assessment-methods/personality-tests/", label: "U.S. Office of Personnel Management – personlighetstest vid urval" },
    { href: "https://www.opm.gov/frequently-asked-questions/assessment-policy-faq/job-analysis/what-is-a-job-analysis/", label: "U.S. Office of Personnel Management – arbetsanalys och krav i en tjänst" },
    fiveFactors,
  ],
};

export const self: KnowledgeGuide = {
  route: explore.self.href, published,
  title: "Självkännedom – tre övningar för att förstå dig själv",
  h1: "Hur får jag bättre självkännedom?",
  description: "Prova tre övningar i självkännedom. Lägg märke till en reaktion, be om konkret återkoppling och pröva ett nytt sätt att agera under en vecka.",
  breadcrumb: "Självkännedom",
  intro: "Självkännedom handlar bland annat om att förstå vad du känner, vad du behöver och hur du brukar agera. Börja med en liten händelse du skulle vilja förstå bättre. Jämför din egen upplevelse med vad någon annan faktiskt kunde se.",
  sections: [
    { title: "1. Skilj på vad som hände och vad du tänkte", paragraphs: [
      "Du får frågan om du kan ordna en födelsedagsmiddag. Du svarar ja direkt och känner dig sedan irriterad. Skriv tre korta rader medan du minns situationen.",
    ], items: [
      { label: "Händelsen", body: "”Jag sa ja innan jag hade kontrollerat kalendern.”" },
      { label: "Min tolkning", body: "”Jag tänkte att de andra skulle bli besvikna om jag tvekade.”" },
      { label: "Mitt behov", body: "”Jag ville få tid att tänka och dela ansvaret med någon.”" },
    ] },
    { title: "2. Be om ett exempel från någon du litar på", paragraphs: [
      "Fråga ”Vad lade du märke till när vi delade upp uppgifterna?” Ge den andra tid att beskriva något konkret. Du kanske får höra att du lät entusiastisk. Berätta hur det kändes på insidan och se om ni kan förstå skillnaden.",
      "I en studie av Simine Vazire varierade träffsäkerheten i egna och andras omdömen beroende på vilket drag som bedömdes. Se återkopplingen som en annan utsiktspunkt. Du avgör själv vad du vill ta med dig.",
    ], links: [{ href: "/sund-relation", label: "Närhet och egna behov i en sund relation" }] },
    { title: "3. Pröva ett nytt svar i en vecka", paragraphs: [
      "Nästa gång någon ber dig ta ansvar kan du säga ”Jag behöver titta på veckan först. Jag svarar efter lunch.” Skriv ned hur det kändes att vänta, vad personen faktiskt sa och vilket beslut du sedan fattade.",
      "Titta på anteckningarna efter en vecka. Var det lättare att välja när du fick tid? Kanske vill du behålla pausen eller prova att be någon dela uppgiften med dig nästa gång.",
    ] },
    { title: "Kan ett test ge mig mer självkännedom?", paragraphs: [
      "Använd gärna en beskrivning som en fråga att pröva. Om du känner igen dig i att stötta andra, leta efter en situation där det fungerade väl och en där du tog på dig mer än du ville. Det gör resultatet användbart även när bara en del känns rätt.",
    ], links: [explore.strengths, links.tolkning] },
  ],
  related: [explore.traits, explore.profile, links.bigFive, explore.social],
  sources: [observers, research.fleeson],
};
