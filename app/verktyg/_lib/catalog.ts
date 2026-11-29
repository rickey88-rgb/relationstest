
import { plannerTools } from "../_planner/catalog";
import type { PlannerKind } from "../_planner/model";

export const siteUrl = "https://www.relationsvarning.se";
export const toolsPath = "/verktyg";
export const toolsHeading = "Gratis verktyg för ADHD, autism och AuDHD";
export const toolsTitle = "Gratis NPF-verktyg för tid och planering";
export const toolsDescription = "Gratis timers och schemageneratorer för ADHD, autism och AuDHD. Gör visuella scheman, följ tiden och skriv ut i A4 direkt i webbläsaren.";

const voiceFaq = {
  question: "Hur använder jag det svenska röststödet?",
  answer: "Öppna Röststöd och välj om du vill höra återstående tid, uppmuntrande kommentarer eller båda. Du kan prova rösten först och ställa in hur ofta den pratar. Lokala svenska röster väljs i första hand. Aktivitetsnamnet sparas i webbläsaren och ingår inte i talet.",
};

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
  visual: TimerKind | PlannerKind;
  name: string;
  title: string;
  description: string;
  summary: string;
  linkDescription: string;
  examples: readonly { title: string; text: string }[];
  faq: readonly { question: string; answer: string }[];
};

export const publishedTools = [
  {
    id: "visuell-timer",
    category: "tid-och-fokus",
    visual: "dial",
    name: "Visuell timer",
    title: "Visuell timer med svenskt röststöd | Relationsvarning",
    description: "Gratis visuell timer med en cirkel som krymper. Med svenskt röststöd kan du välja tidsbesked om tiden som är kvar och lugn uppmuntran.",
    summary: "Se cirkeln krympa. Hör tidsbesked på svenska och välj till uppmuntran.",
    linkDescription: "En kostnadsfri visuell timer med en cirkel som krymper. Svenskt röststöd kan ge tidsbesked och valfri uppmuntran. Ingen registrering krävs.",
    examples: [
      { title: "Avgränsa en uppgift", text: "Ställ in tio minuter för att börja plocka undan. När tiden är slut kan du bestämma om du vill avsluta eller fortsätta." },
      { title: "Gör en väntan synlig", text: "Ställ timern på tiden som är kvar till en aktivitet. Cirkeln ger ett sätt att följa väntan utan att behöva läsa klockan." },
    ],
    faq: [
      { question: "Hur visar timern tiden?", answer: "Hela cirkeln motsvarar den tid du valde. Den färgade delen krymper med tiden och försvinner när nedräkningen är klar." },
      { question: "Kan jag dölja siffrorna och köra timern tyst?", answer: "Ja. Under Inställningar kan du dölja siffrorna och välja Tyst. Låt Röststöd vara avstängt. Timern visar i text när tiden är slut." },
      { question: "Vad händer om jag byter flik?", answer: "Timern räknar från en sluttid och visar rätt tid när du kommer tillbaka. Webbläsaren kan skjuta upp ljudsignalen i viloläge. Röstmeddelanden som missades i bakgrunden hoppas över." },
      voiceFaq,
    ],
  },
  {
    id: "timstock",
    category: "tid-och-fokus",
    visual: "segments",
    name: "Digital timstock",
    title: "Digital timstock med svenskt röststöd | Relationsvarning",
    description: "Gratis digital timstock med tio segment som slocknar. Välj svenskt röststöd med tidsbesked, valfri uppmuntran och en röst som passar dig.",
    summary: "Följ segmenten som slocknar. Svenskt röststöd kan ge tidsbesked och valfri uppmuntran.",
    linkDescription: "En kostnadsfri digital timstock som visar tiden med tio segment. Svenskt röststöd ger valbara tidsbesked och uppmuntran. Ingen registrering krävs.",
    examples: [
      { title: "Förbered ett byte", text: "Välj fem minuter innan det är dags att byta aktivitet. Placera skärmen där du eller gruppen enkelt kan se hur många segment som är kvar." },
      { title: "Visa tiden för en paus", text: "Starta timstocken när en paus börjar. Du kan dölja siffrorna om segmenten ger tillräcklig information." },
    ],
    faq: [
      { question: "Hur lång tid motsvarar ett segment?", answer: "Timstocken delar den valda tiden i tio lika delar. Vid tio minuter motsvarar varje segment en minut. Vid fem minuter motsvarar varje segment 30 sekunder." },
      { question: "Kan jag välja en egen tid?", answer: "Ja. Öppna Egen tid och ange minuter och sekunder. Den kortaste tiden är en sekund." },
      { question: "Kan jag visa timstocken över hela skärmen?", answer: "Ja. Använd knappen Helskärm ovanför nedräkningen. Om webbläsaren saknar stöd öppnas en vy som fyller webbläsarfönstret." },
      voiceFaq,
    ],
  },
  {
    id: "pomodoro-timer",
    category: "tid-och-fokus",
    visual: "focus",
    name: "Pomodoro-timer",
    title: "Pomodoro-timer med svenskt röststöd | Relationsvarning",
    description: "Gratis Pomodoro-timer med flexibla fokuspass och pauser. Välj svenskt röststöd för tidsbesked, övergångar och valfri uppmuntran.",
    summary: "Hör tidsbesked och fasbyten på svenska när du växlar mellan fokus och paus. Lägg till uppmuntran om du vill.",
    linkDescription: "En kostnadsfri Pomodoro-timer med flexibla fokuspass och pauser. Svenskt röststöd kan ge tidsbesked, meddela övergångar och ge valfri uppmuntran. Ingen registrering krävs.",
    examples: [
      { title: "Börja med en kort stund", text: "Prova tio minuter med en avgränsad uppgift och tre minuter paus. Lägg upp nästa pass först när du vill fortsätta." },
      { title: "Låt pausen ta sin tid", text: "Förläng pausen med en minut om du vill hinna avsluta den i lugn och ro. Du kan också hoppa över pausen och själv starta nästa fokuspass." },
    ],
    faq: [
      { question: "När kommer den långa pausen?", answer: "Efter vart fjärde avslutat fokuspass föreslås en lång paus. Du väljer själv hur lång den ska vara under Anpassa tider." },
      { question: "Startar nästa del automatiskt?", answer: "Du trycker på Start när du vill fortsätta. Under Inställningar kan du välja automatisk start för pauser, fokuspass eller båda." },
      { question: "Hur räknas fokuspass?", answer: "Ett pass räknas när fokustiden tar slut. Du kan återställa den aktuella nedräkningen utan att nollställa passräknaren. Passräknaren nollställs när du lämnar sidan." },
      voiceFaq,
    ],
  },
  ...plannerTools,
] as const satisfies readonly ToolDefinition[];

export type Tool = typeof publishedTools[number];
export type ToolId = Tool["id"];
export type TimerId = Extract<Tool, { category: "tid-och-fokus" }>["id"];
export type PlannerId = typeof plannerTools[number]["id"];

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
