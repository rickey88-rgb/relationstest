import type { Product } from "./config";

type Rule = { ids: readonly number[]; title: string; insight: string; action: string; observe: string };
type Lens = { id: string; title: string; lead: string; ids: readonly number[]; kind: "lanes" | "senses" | "dial" };
type Material = { short: readonly string[]; labels: readonly string[]; lenses: readonly Lens[]; rules: readonly Rule[]; examples: readonly (readonly number[])[] };

export const material: Record<Product, Material> = {
  adhd: {
    short: ["Fokus", "Organisation", "Impulser", "Rastlöshet", "Igångsättning", "Vardag"],
    labels: ["Lyssna med fokus", "Läsa om", "Störningar omkring dig", "Hålla kvar fokus", "Missade detaljer",
      "Prioritera uppgifter", "Uppgifter blir liggande", "Bedöma planeringen", "Hitta saker", "Slutföra innan nästa",
      "Tänka före du talar", "Snabba beslut", "Vänta på din tur", "Avbryta andra", "Följa en impuls",
      "Inre rastlöshet", "Behov av rörelse", "Varva ner", "Söka stimulans", "Mental ro",
      "Start under tidspress", "Märka tiden som går", "Komma igång trots vilja", "Fastna i det intressanta", "Motiveras av nyhet",
      "Arbete och studier", "Relationer", "Ansträngning i vardagen", "Flera delar av livet", "Tidigare i livet"],
    lenses: [
      { id: "exekutiv", title: "Exekutiva funktioner", lead: "Följ dina svar om att prioritera, planera, komma igång, märka tiden och avsluta uppgifter.", ids: [6, 8, 23, 22, 10], kind: "lanes" },
      { id: "fokus", title: "Uppmärksamhet i olika situationer", lead: "Fokus när du lyssnar, läser eller arbetar länge kan se olika ut. Jämför de fem situationer testet frågar om.", ids: [1, 2, 3, 4, 5], kind: "lanes" },
      { id: "tempo", title: "Impulser och inre tempo", lead: "Se hur ofta du beskriver snabba beslut, avbrott, rastlöshet och behov av stimulans.", ids: [12, 14, 16, 18, 19], kind: "dial" },
    ],
    rules: [
      { ids: [6, 8, 23], title: "När starten kräver flera beslut", insight: "Att välja ordning, uppskatta planeringen och faktiskt börja återkommer tillsammans i dina svar.", action: "Skriv ned ett synligt första steg och gör det i två minuter vid en bestämd tid.", observe: "Lägg märke till om starten går lättare när ordningen redan är bestämd." },
      { ids: [21, 22, 25], title: "När pressen gör tiden konkret", insight: "Tidspress, överraskning över hur tiden gått och starkare motivation vid brådska återkommer samtidigt.", action: "Välj en uppgift och sätt en första avstämning före själva slutdatumet.", observe: "Notera hur långt du hunnit när avstämningen kommer och om du började tidigare." },
      { ids: [3, 4, 5], title: "När omgivningen tar fokus", insight: "Störningar, tappat fokus över tid och missade detaljer är tre erfarenheter du rapporterar ofta.", action: "Prova ett kort arbetspass med färre störningar och en enkel checklista för sista genomläsningen.", observe: "Jämför hur lätt det är att komma tillbaka till uppgiften och vilka detaljer listan fångar." },
      { ids: [12, 15, 19], title: "Snabba beslut när tempot är högt", insight: "Impulsiva beslut, ändrade planer i stunden och ett behov av stimulans är tydliga i samma svarsmönster.", action: "Fånga impulser som ändrar en pågående uppgift i en anteckning.", observe: "Se vilka idéer du fortfarande vill följa efter nästa naturliga paus." },
      { ids: [13, 14], title: "När tanken vill fram direkt", insight: "Svårighet att vänta på din tur och att avbryta rapporteras samtidigt.", action: "Skriv ett nyckelord i ett samtal där det passar. Gå tillbaka till det när den andra har pratat klart.", observe: "Lägg märke till om nyckelordet hjälper dig behålla tanken och höra klart." },
      { ids: [16, 18, 20], title: "När kroppen eller tankarna fortsätter", insight: "Inre rastlöshet, svårigheter att varva ner och hög mental aktivitet syns tillsammans.", action: "Prova en kort återkommande övergång efter dagens sista krav, till exempel en promenad eller en lugn rutin.", observe: "Lägg märke till om det går lättare att byta till kvällens aktivitet." },
      { ids: [23, 24], title: "Olika villkor för start och fördjupning", insight: "Du rapporterar både svårigheter att komma igång och att ibland fastna länge i det som engagerar.", action: "Prova en signal för att börja med en mindre lockande uppgift och en annan för att avsluta något uppslukande.", observe: "Se vilken av signalerna som är lättast att använda i en vanlig vecka." },
    ],
    examples: [
      [2,3,2,2,2, 4,4,4,3,3, 1,1,1,0,1, 1,0,1,1,1, 4,4,4,3,4, 3,2,3,3,3],
      [2,1,2,2,1, 1,2,1,1,2, 4,4,4,4,4, 4,3,4,4,4, 2,2,1,2,3, 2,4,3,3,2],
      [4,3,4,4,4, 4,3,4,3,4, 3,4,3,3,4, 3,3,4,4,4, 4,4,4,4,4, 4,4,4,4,3],
    ],
  },
  autism: {
    short: ["Samspel", "Kommunikation", "Förutsägbarhet", "Sensorik", "Intressen", "Vardagshistoria"],
    labels: ["Tänka aktivt på beteendet", "Turordning i samtal", "Sociala förväntningar", "Social energi", "Tydliga sammanhang",
      "Uppfatta antydningar", "Bokstavlig tolkning", "Tolka samtal i efterhand", "Läsa samtalssignaler", "Direkt sätt att uttrycka sig",
      "Ändrade planer", "Veta i förväg", "Byta plan eller aktivitet", "Göra på ett bestämt sätt", "Tid för att ställa om",
      "Ljud", "Övriga sinnesintryck", "Många samtidiga intryck", "Undvika vissa miljöer", "Återhämtning efter intryck",
      "Bli uppslukad", "Förstå i detalj", "Prata länge om intressen", "Återkommande intressen", "Avbryta starkt fokus",
      "Direkt vardagspåverkan", "Behov av återhämtning", "Kompensationsstrategier", "Långvarighet", "Flera livsområden"],
    lenses: [
      { id: "socialt", title: "Social kommunikation och anpassning", lead: "Svaren visar hur aktiv tolkning, social energi och kompensation varierar. En bred fråga om kompensation visas bredvid närliggande observationer, utan ett separat maskeringsindex.", ids: [1, 4, 6, 8, 28], kind: "dial" },
      { id: "sensorik", title: "Din sensoriska vardag", lead: "Följ svaren om ljud, samtidiga intryck, undvikande och återhämtning. Flera andra sinnen ingår i samma fråga och får en gemensam mätare.", ids: [16, 17, 18, 19, 20], kind: "senses" },
      { id: "omstallning", title: "Rutiner, omställning och flexibilitet", lead: "Jämför hur du svarade om ändrade planer, att veta i förväg, omställning och vardagsrutiner.", ids: [11, 12, 13, 14, 15], kind: "lanes" },
    ],
    rules: [
      { ids: [6, 8, 9], title: "Outtalade signaler kräver efterarbete", insight: "Antydningar, signaler om vart ett samtal är på väg och analys efteråt framträder tillsammans.", action: "Prova en konkret följdfråga i ett tryggt sammanhang, till exempel «Vad vill du att jag gör härnäst?»", observe: "Notera om tydligare svar gör det lättare att lämna samtalet utan att gå igenom det på nytt." },
      { ids: [1, 4, 28], title: "Aktiv anpassning och social energi", insight: "Du beskriver aktiv uppmärksamhet på beteendet, social ansträngning och strategier för att hantera sådant som andra verkar göra automatiskt.", action: "Prova ett tydligare upplägg, en paus eller ett mindre kravfyllt sätt att delta i ett återkommande möte.", observe: "Lägg märke till hur mycket energi du har kvar efteråt och vad som går att upprepa." },
      { ids: [18, 19, 20], title: "När många intryck följs av återhämtning", insight: "Du rapporterar samlade intryck, undvikande av vissa miljöer och ett behov av återhämtning.", action: "Prova en lugnare tidpunkt, en tydlig plats att ta paus på eller en kortare vistelse.", observe: "Lägg märke till när intrycken börjar ta över och hur lång återhämtning du behöver efteråt." },
      { ids: [11, 13, 15], title: "Omställning behöver eget utrymme", insight: "Ändrade planer, snabba växlingar och tiden som behövs efter en ändring är tydliga i samma svarsmönster.", action: "Skriv ned vad som ändras och vad som fortfarande gäller. Ta en kort övergång innan nästa aktivitet.", observe: "Märk om det blir lättare att återuppta uppgiften när du vet vad som gäller." },
      { ids: [5, 12], title: "Förutsägbarhet underlättar på flera håll", insight: "Du föredrar tydliga sociala sammanhang och beskriver att det fungerar bättre när du vet vad som ska hända.", action: "Be om ett enkelt förhandsbesked med tid, plats och förväntningar inför nästa gemensamma aktivitet.", observe: "Se vilken del av förhandsbeskedet som gjorde störst skillnad." },
      { ids: [21, 22, 25], title: "Fördjupning och växling har olika villkor", insight: "Uppslukande fokus, lust att förstå detaljer och svårighet att avbryta framträder samtidigt.", action: "Ge ett intresse en planerad stund. Avsluta med en anteckning om var du vill fortsätta efter nästa aktivitet.", observe: "Pröva om en tydlig avbrottspunkt gör det lättare att växla och hitta tillbaka." },
      { ids: [4, 20, 27], title: "Återhämtning efter flera slags krav", insight: "Du beskriver både kostnaden för sociala situationer och återhämtningsbehov efter krävande sammanhang.", action: "Avsätt en stund utan nya krav efter ett tillfälle som brukar ta energi. Välj miljö och aktivitet själv.", observe: "Notera hur starten på nästa uppgift känns när du hunnit återhämta dig." },
    ],
    examples: [
      [2,1,2,2,3, 1,1,2,1,2, 4,4,4,3,4, 4,3,4,4,4, 2,2,1,2,2, 3,4,1,3,4],
      [4,3,4,4,4, 4,4,4,4,3, 2,3,2,1,2, 1,1,2,1,2, 2,3,2,2,1, 3,3,4,4,3],
      [2,1,2,2,2, 2,1,2,2,2, 3,3,3,2,4, 1,1,2,2,2, 4,4,4,4,4, 3,2,2,4,3],
    ],
  },
};
