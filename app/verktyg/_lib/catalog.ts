
export const siteUrl = "https://www.relationsvarning.se";
export const toolsPath = "/verktyg";
export const toolsHeading = "Gratis verktyg för ADHD, autism och AuDHD";
export const toolsDescription = "Tre gratis tidsstöd för vardagen. Se hur länge det är kvar, förbered dig inför ett byte eller växla mellan fokus och paus. Direkt i webbläsaren, utan registrering.";

const categories = [
  { id: "tid-och-fokus", title: "Tid och fokus", description: "Välj det sätt att se tid som passar det du gör." },
  { id: "planering-och-struktur", title: "Planering och struktur", description: "Gör dagens uppgifter och ordningen mellan dem tydligare." },
  { id: "energi-och-aterhamtning", title: "Energi och återhämtning", description: "Skapa utrymme för pauser och följ din ork i vardagen." },
  { id: "kommunikation-och-anpassningar", title: "Kommunikation och anpassningar", description: "Formulera vad som underlättar för dig i olika situationer." },
] as const;

export type TimerKind = "dial" | "segments" | "focus";
type ToolDefinition = {
  id: string;
  category: typeof categories[number]["id"];
  visual: TimerKind;
  name: string;
  title: string;
  description: string;
  summary: string;
  linkDescription: string;
  examples: { title: string; text: string }[];
  faq: { question: string; answer: string }[];
};

export const publishedTools = [
  {
    id: "visuell-timer",
    category: "tid-och-fokus",
    visual: "dial",
    name: "Visuell timer",
    title: "Visuell timer online – gratis nedräkning | Relationsvarning",
    description: "Se tiden som är kvar med en färgyta som krymper. Välj egen tid, visa eller dölj siffror och använd timern tyst eller med en mjuk signal.",
    summary: "Se hur mycket tid som är kvar när den färgade delen av cirkeln krymper.",
    linkDescription: "En kostnadsfri visuell timer i webbläsaren. En cirkelformad färgyta krymper under nedräkningen. Timern har valbar tidsvisning och kräver ingen registrering.",
    examples: [
      { title: "Avgränsa en uppgift", text: "Ställ in tio minuter för att börja plocka undan. När tiden är slut kan du bestämma om du vill avsluta eller fortsätta." },
      { title: "Gör en väntan synlig", text: "Ställ timern på tiden som är kvar till en aktivitet. Cirkeln ger ett sätt att följa väntan utan att behöva läsa klockan." },
    ],
    faq: [
      { question: "Hur visar timern tiden?", answer: "Hela cirkeln motsvarar den tid du valde. Den färgade delen krymper med tiden och försvinner när nedräkningen är klar." },
      { question: "Kan jag dölja siffrorna och köra timern tyst?", answer: "Ja. Under Inställningar kan du dölja siffrorna och välja Tyst. Texten visar när tiden är slut även om signalen är avstängd." },
      { question: "Vad händer om jag byter flik?", answer: "Timern räknar från en sluttid och visar rätt tid när du kommer tillbaka. Webbläsaren kan skjuta upp signalen om fliken eller enheten är i viloläge." },
    ],
  },
  {
    id: "timstock",
    category: "tid-och-fokus",
    visual: "segments",
    name: "Digital timstock",
    title: "Digital timstock online – gratis tidsstöd | Relationsvarning",
    description: "Följ tiden i tydliga segment som slocknar ett i taget. Gratis digital timstock med egen tid, helskärm och valbar ljudsignal.",
    summary: "Följ hur tiden minskar i tydliga segment som slocknar ett i taget.",
    linkDescription: "Ett kostnadsfritt digitalt tidsstöd i webbläsaren. Segmenten försvinner ett i taget och visar hur stor del av tiden som är kvar. Ingen registrering krävs.",
    examples: [
      { title: "Förbered ett byte", text: "Välj fem minuter innan det är dags att byta aktivitet. Placera skärmen där du eller gruppen enkelt kan se hur många segment som är kvar." },
      { title: "Visa tiden för en paus", text: "Starta timstocken när en paus börjar. Du kan dölja siffrorna om segmenten ger tillräcklig information." },
    ],
    faq: [
      { question: "Hur lång tid motsvarar ett segment?", answer: "Timstocken delar den valda tiden i tio lika delar. Vid tio minuter motsvarar varje segment en minut. Vid fem minuter motsvarar varje segment 30 sekunder." },
      { question: "Kan jag välja en egen tid?", answer: "Ja. Öppna Egen tid och ange minuter och sekunder. Den kortaste tiden är en sekund." },
      { question: "Kan jag visa timstocken över hela skärmen?", answer: "Ja. Använd knappen Helskärm ovanför nedräkningen. Om webbläsaren saknar stöd öppnas en vy som fyller webbläsarfönstret." },
    ],
  },
  {
    id: "pomodoro-timer",
    category: "tid-och-fokus",
    visual: "focus",
    name: "Pomodoro-timer",
    title: "Pomodoro-timer online – fokus och pauser | Relationsvarning",
    description: "Växla mellan fokus och återhämtning med en gratis Pomodoro-timer. Välj egen fokustid, korta och långa pauser och när nästa pass startar.",
    summary: "Ge både fokus och paus plats. Välj ett upplägg eller ställ in dina egna tider.",
    linkDescription: "En kostnadsfri Pomodoro-timer i webbläsaren med anpassningsbara fokuspass, korta och långa pauser samt valbara övergångar. Ingen registrering krävs.",
    examples: [
      { title: "Börja med en kort stund", text: "Prova tio minuter med en avgränsad uppgift och tre minuter paus. Lägg upp nästa pass först när du vill fortsätta." },
      { title: "Låt pausen ta sin tid", text: "Förläng pausen med en minut om du vill hinna avsluta den i lugn och ro. Du kan också hoppa över pausen och själv starta nästa fokuspass." },
    ],
    faq: [
      { question: "När kommer den långa pausen?", answer: "Efter vart fjärde avslutat fokuspass föreslås en lång paus. Du väljer själv hur lång den ska vara under Anpassa tider." },
      { question: "Startar nästa del automatiskt?", answer: "Du trycker på Start när du vill fortsätta. Under Inställningar kan du välja automatisk start för pauser, fokuspass eller båda." },
      { question: "Hur räknas fokuspass?", answer: "Ett pass räknas när fokustiden tar slut. Du kan återställa den aktuella nedräkningen utan att nollställa passräknaren. Passräknaren nollställs när du lämnar sidan." },
    ],
  },
] as const satisfies readonly ToolDefinition[];

export type Tool = typeof publishedTools[number];
export type ToolId = Tool["id"];

export function toolPath(id: ToolId) {
  return `${toolsPath}/${id}`;
}

export function findTool(id: string): Tool | undefined {
  return publishedTools.find((tool) => tool.id === id);
}

export const publishedCategories = categories.flatMap((category) => {
  const tools = publishedTools.filter((tool) => tool.category === category.id);
  return tools.length ? [{ ...category, tools }] : [];
});
