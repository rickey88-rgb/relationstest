import { knowledgeLinks, type KnowledgeLink } from "./persona-big-five-factors";
import { explore } from "./persona-explore";

export type QuickTest = {
  route: string;
  title: string;
  h1: string;
  description: string;
  intro: string;
  context: string;
  followUp: string;
  related: KnowledgeLink[];
  themes: {
    name: string;
    // Alternating perspectives. Items 2 and 4 describe the opposite preference.
    items: [string, string, string, string];
    reflections: [string, string, string];
  }[];
};

export const social: QuickTest = {
  route: explore.social.href,
  title: "Introvert eller extrovert? Gratis test med 12 frågor",
  h1: "Är du introvert eller extrovert?",
  description: "Gör ett gratis introvert–extrovert-test. Utforska hur du tar kontakt, umgås och hämtar energi. Få tre konkreta råd direkt utan registrering.",
  intro: "Du kan älska en stor middag och ändå vilja vara ensam dagen efter. Hur ser din blandning av socialt initiativ, sällskap och återhämtning ut?",
  context: "I Big Five beskrivs extraversion på en skala. Här får du reflektera över tre vardagssituationer var för sig. Du kan känna igen både introverta och extroverta sidor. De här frågorna mäter ingen Big Five-poäng.",
  followUp: "Efter nästa träff, skriv ned när du helst ville stanna och när du ville gå. Var det människorna, ljudnivån eller hur länge ni sågs som spelade störst roll?",
  related: [knowledgeLinks.extraversion, explore.types, explore.profile, explore.self],
  themes: [
    {
      name: "Att ta kontakt",
      items: [
        "På en tillställning där jag bara känner värden börjar jag prata med någon ny.",
        "I en ny grupp lyssnar jag gärna en stund innan jag säger något.",
        "När jag har haft ett bra samtal föreslår jag själv att vi ses igen.",
        "Om flera pratar samtidigt väntar jag helst på en inbjudan till samtalet.",
      ],
      reflections: [
        "Du verkar trivas med att få en stund att känna in rummet. Kom lite tidigt nästa gång så att du kan lära känna en person innan fler kommer.",
        "Dina svar ger ingen entydig bild av vem som tar första steget. Jämför ett samtal med en främling med ett där du vet att ni delar ett intresse.",
        "Du verkar gärna öppna samtalet själv. Pröva att ställa en följdfråga och lämna en stunds tystnad så att fler kan ta initiativ.",
      ],
    },
    {
      name: "Sätt att umgås",
      items: [
        "När jag planerar en ledig kväll vill jag gärna samla flera vänner på samma gång.",
        "På en fest söker jag upp ett lugnt hörn där jag kan prata länge med en person.",
        "När jag går på en kurs ser jag fram emot att mingla med de andra i pausen.",
        "För att lära känna en ny kollega väljer jag helst en lunch på tu man hand.",
      ],
      reflections: [
        "Du verkar föredra samtal med färre personer åt gången. Föreslå en promenad med en vän du sällan hinner prata med i grupp.",
        "Både små och stora sammanhang kan ha sin plats. Fundera på om du längtar efter att hinna prata färdigt eller att träffa många nästa gång du planerar något.",
        "Du verkar uppskatta när många kan mötas. Prova att bjuda ihop två grupper kring en enkel aktivitet där nya deltagare lätt kan komma in.",
      ],
    },
    {
      name: "Återhämtning",
      items: [
        "Efter en koncentrerad dag på egen hand får jag ny energi av att träffa folk.",
        "Efter flera timmar med andra väljer jag helst en stund helt för mig själv.",
        "När en trevlig middag är över vill jag gärna följa med om någon föreslår en fortsättning.",
        "Om jag har två sociala aktiviteter samma dag ser jag till att ha egen tid mellan dem.",
      ],
      reflections: [
        "En paus på egen hand verkar passa dig. Berätta i förväg när du vill gå hem så blir det lättare att lämna i tid även om du har roligt.",
        "Du beskriver inget tydligt mönster kring återhämtning. Känn efter både direkt efter en träff och nästa morgon innan du fyller nästa lediga kväll.",
        "Sällskap verkar ofta ge dig ny energi. Prova att lägga ett kort samtal med en vän efter en lång stunds ensamarbete och se hur det känns.",
      ],
    },
  ],
};

export const profile: QuickTest = {
  route: explore.profile.href,
  title: "Personlighetsprofil – gratis test om dina vardagsval",
  h1: "Din personlighetsprofil i vardagen",
  description: "Utforska hur du planerar, provar nya vägar och fattar beslut tillsammans med andra. Få en gratis personlighetsprofil med tre praktiska råd efter 12 frågor.",
  intro: "När en ledig helg ligger framför dig, vill du boka något nu eller vänta och se? Utforska tre val som kan säga något om hur du vill ha din vardag.",
  context: "Din korta profil beskriver hur du förhåller dig till planer, nya erfarenheter och gemensamma beslut. Du får ett konkret förslag inom varje område. En fullständig Big Five-profil omfattar fler delar av din personlighet.",
  followUp: "Välj en plan du gör ihop med någon annan. Fyll i var för sig vad ni vill bestämma nu, vad som får vara öppet och när ni vill stämma av.",
  related: [explore.traits, knowledgeLinks.bigFive, explore.models, explore.strengths],
  themes: [
    {
      name: "Planering",
      items: [
        "Inför en ledig lördag bestämmer jag redan på fredagen vad jag vill hinna med.",
        "På en resa lämnar jag helst dagens program öppet tills jag vet vad jag känner för.",
        "När jag får en större uppgift skriver jag in delmål i kalendern direkt.",
        "När jag lagar middag bestämmer jag under tiden vad som ska serveras till.",
      ],
      reflections: [
        "Du verkar uppskatta en öppen plan. Kom överens om en enda hållpunkt när andra är inblandade, till exempel när ni behöver åka hem.",
        "Du verkar inte luta tydligt åt vare sig fasta eller öppna planer. Dela nästa dags lista i sådant som har en tid och sådant du kan välja i stunden.",
        "Du verkar trivas när du vet vad som väntar. Lämna en lucka i nästa plan och se om den gör det lättare att hantera ändringar.",
      ],
    },
    {
      name: "Nytt och välbekant",
      items: [
        "När jag har tid över på väg hem väljer jag en gata jag aldrig har gått på.",
        "När jag behöver koppla av väljer jag gärna en berättelse jag redan känner till.",
        "När jag får välja aktivitet för en ledig dag föreslår jag något jag aldrig har provat.",
        "När jag bjuder vänner på mat håller jag mig till ett recept jag kan utantill.",
      ],
      reflections: [
        "Du verkar gärna utgå från det välbekanta. Vill du få in variation kan du byta en liten del i något du redan tycker om, som en ny krydda i en favoriträtt.",
        "Dina svar pekar åt olika håll eller ligger nära mitten. Lägg märke till om du söker mer variation när du har gott om tid eller när andra tar initiativ.",
        "Du verkar gärna pröva nya vägar. Välj en ny upplevelse som du vill återvända till och se vad du upptäcker andra gången.",
      ],
    },
    {
      name: "Att tänka tillsammans",
      items: [
        "När vi har flera alternativ får jag klarhet genom att resonera högt med de andra.",
        "Inför ett gemensamt beslut vill jag först formulera min egen uppfattning i lugn och ro.",
        "När jag kör fast i ett val ber jag någon bolla även mina halvfärdiga idéer.",
        "När jag får en ny fråga på ett möte ber jag gärna att få återkomma efteråt.",
      ],
      reflections: [
        "Du verkar gärna tänka färdigt i fred. Be om frågan före nästa möte och ta med ett första förslag att diskutera.",
        "Dina svar visar ingen stark lutning åt ett håll. Prova att börja med två minuters egna anteckningar och jämför sedan era tankar.",
        "Du verkar tänka bra i samtal. Säg gärna när du prövar en idé högt så att andra vet att beslutet fortfarande är öppet.",
      ],
    },
  ],
};

export const strengths: QuickTest = {
  route: explore.strengths.href,
  title: "Personliga styrkor – gratis test med konkreta exempel",
  h1: "Vilka är dina personliga styrkor?",
  description: "Upptäck styrkor i hur du löser problem, stöttar andra och följer upp. Svara på 12 frågor och få förslag på hur du kan använda dina styrkor i vardagen.",
  intro: "Vad bidrar du med när planer spricker eller en vän ber om hjälp? Utgå från sådant du faktiskt gör och få ord för styrkor du kan ha tagit för givna.",
  context: "Inom varje område jämför du två sätt att bidra. Du kanske har lätt att hitta nya idéer eller är särskilt bra på att se vad som behöver kontrolleras. Båda kan vara styrkor. Frågorna bedömer varken prestation eller lämplighet för ett jobb.",
  followUp: "Välj ett förslag och skriv om ett tillfälle då du använde styrkan. Vad gjorde du konkret? Vad blev lättare för någon annan? Fråga gärna personen hur den upplevde det.",
  related: [explore.self, explore.jobs, explore.profile, knowledgeLinks.tolkning],
  themes: [
    {
      name: "Problemlösning",
      items: [
        "När en bokning blir inställd kommer jag snabbt på flera andra sätt att få till träffen.",
        "När en lösning föreslås ser jag tidigt vilka detaljer vi behöver kontrollera.",
        "När en arbetsmetod kör fast lånar jag idéer från helt andra sammanhang.",
        "När något går sönder försöker jag återskapa felet steg för steg.",
      ],
      reflections: [
        "Din styrka kan vara att granska detaljer. Ta en idé som gruppen gillar och föreslå ett litet försök som visar om den håller.",
        "Både idéskapande och granskning är värda att utforska. Prova två separata rundor nästa gång, först förslag och sedan kontroll. När gjorde din insats mest skillnad?",
        "Din styrka kan vara att se alternativ. Vid nästa hinder, skriv ned tre möjliga vägar och låt någon annan välja vilken ni undersöker först.",
      ],
    },
    {
      name: "Stöd till andra",
      items: [
        "När en vän har haft en svår dag hjälper jag till att sätta ord på vad som kändes jobbigt.",
        "När någon har för mycket att göra ser jag en konkret uppgift jag kan ta över.",
        "Om en person blir avbruten i ett samtal hjälper jag personen att få ordet igen.",
        "När en vän behöver hjälp hittar jag snabbt rätt kontakt eller information.",
      ],
      reflections: [
        "Praktisk hjälp kan vara ett av dina sätt att visa omtanke. Erbjud en tydligt avgränsad insats och låt den andra välja om den passar.",
        "Både lyssnande och praktisk hjälp kan vara resurser för dig. Fråga nästa gång om personen helst vill prata eller hitta ett första steg tillsammans.",
        "Att ge plats åt andras röster kan vara din styrka. Återge kort vad du hörde och fråga om du uppfattade det viktigaste rätt.",
      ],
    },
    {
      name: "Genomförande",
      items: [
        "När vi pratar om en utflykt tar jag första steget och föreslår ett datum.",
        "När flera har hjälpts åt följer jag upp att de sista detaljerna blir klara.",
        "När andra tvekar visar jag hur vi kan komma igång med ett enkelt första försök.",
        "När ett projekt är nästan färdigt ser jag till att den som tar över har allt den behöver.",
      ],
      reflections: [
        "Att knyta ihop arbetet kan vara en styrka. Kom överens om vad som räknas som klart och vem som ansvarar för varje sista steg.",
        "Du kan utforska både starten och avslutningen. Tänk på en gemensam uppgift och fråga de andra i vilket skede de hade mest nytta av dig.",
        "Att sätta saker i rörelse kan vara din styrka. Föreslå en första handling som tar högst tio minuter och bestäm tillsammans vem som tar vid.",
      ],
    },
  ],
};
