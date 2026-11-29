import { cleaningSchedule, defaultCleaning, rooms, type CleaningOptions } from "./cleaning";
import { activity, days, newSchedule, type Day, type Icon, type Part, type PlannerKind, type Schedule } from "./model";

type Step = readonly [title: string, icon: Icon, minutes?: number, start?: string, note?: string];
type Template = { id: string; title: string; summary: string; make: () => Schedule };
const iconColor = { list: "sage", sun: "sand", moon: "violet", meal: "sand", book: "blue", work: "blue", house: "sage", spark: "rose", drop: "blue", walk: "sage", pause: "violet", bag: "rose" } as const;

function buildStep([title, icon, minutes, start, note]: Step, day: Day = "mon", part: Part = "morning") {
  return activity({ title, icon, color: iconColor[icon], minutes: minutes ?? null, start: start ?? "", note: note ?? "", day, part });
}

function list(kind: "day" | "routine", id: string, title: string, summary: string, steps: readonly Step[], bright = false): Template {
  return { id, title, summary, make: () => ({
    ...newSchedule(kind, title), appearance: bright ? "bright" : "calm",
    items: steps.map((step) => buildStep(step)),
  }) };
}

type WeekSlot = readonly [on: "all" | "weekdays" | "weekend" | Day, part: Part, step: Step];

function week(id: string, title: string, summary: string, slots: readonly WeekSlot[], goal: string, bright = false): Template {
  return { id, title, summary, make: () => {
    const items = days.flatMap(({ id: weekday }, index) => slots
      .filter(([on]) => on === weekday || on === "all" || (on === "weekdays" && index < 5) || (on === "weekend" && index >= 5))
      .map(([, part, step]) => buildStep(step, weekday, part)));
    return { ...newSchedule("week", title), items, goal, appearance: bright ? "bright" : "calm" };
  } };
}

function clean(id: string, title: string, summary: string, options: Partial<CleaningOptions>): Template {
  return { id, title, summary, make: () => ({ ...cleaningSchedule({ ...defaultCleaning, ...options }), title }) };
}

export const templates: Record<PlannerKind, readonly Template[]> = {
  week: [
    week("vuxna-med-adhd", "Vuxna med ADHD", "Några fasta hållpunkter och utrymme mellan uppgifter.", [
      ["weekdays", "morning", ["Frukost och titta på dagens plan", "meal", 25, "08:00"]],
      ["weekdays", "forenoon", ["Gör ett avgränsat första steg", "work", 25, "09:30", "Skriv vad som ska vara klart efter passet."]],
      ["tue", "afternoon", ["Gör ett ärende på vägen hem", "bag", 30, "16:30"]],
      ["thu", "evening", ["Lägg nycklar och väska vid dörren", "house", 5]],
      ["sun", "evening", ["Välj en sak att förbereda inför måndag", "list", 10]],
    ], "Välj en hållpunkt som är värd att återkomma till."),
    week("barn-med-npf", "Barn med NPF", "Bildstöd för morgon, hemkomst och kväll.", [
      ["weekdays", "morning", ["Ät frukost och borsta tänderna", "sun", 30, "07:00"]],
      ["weekdays", "forenoon", ["Gå till skolan med väskan", "bag", 15, "08:00"]],
      ["weekdays", "afternoon", ["Mellanmål hemma", "meal", 15, "15:30"]],
      ["weekdays", "afternoon", ["Välj en lugn stund efter skolan", "pause", 20]],
      ["all", "evening", ["Pyjamas och saga", "moon", 25, "19:30"]],
      ["sat", "forenoon", ["Välj något att göra tillsammans", "house"]],
    ], "Titta på nästa steg tillsammans.", true),
    week("skolvecka", "Skolvecka", "Skolstart, packning och tid för omställning.", [
      ["weekdays", "morning", ["Kontrollera väska och ytterkläder", "bag", 10, "07:35"]],
      ["weekdays", "forenoon", ["Samling i klassrummet", "book", 15, "08:30"]],
      ["wed", "afternoon", ["Lägg fram det som behövs till läxan", "book", 15]],
      ["fri", "afternoon", ["Ta hem papper och extrakläder", "bag", 5]],
      ["sun", "evening", ["Kolla veckans tider och schemaändringar", "list", 10]],
    ], "Gör plats för tid mellan skola och nästa aktivitet.", true),
    week("arbetsvecka", "Arbetsvecka", "Arbetspass med lunch, pauser och en enkel avslutning.", [
      ["weekdays", "morning", ["Se över dagens uppdrag", "work", 10, "08:30"]],
      ["weekdays", "forenoon", ["Avgränsat arbetspass", "work", 45, "09:00"]],
      ["weekdays", "afternoon", ["Lunch och en stund för att byta miljö", "meal", 45, "12:00"]],
      ["weekdays", "afternoon", ["Skriv nästa steg innan du stänger", "list", 5, "16:15"]],
      ["fri", "afternoon", ["Boka tid för det som får vänta till nästa vecka", "work", 15]],
    ], "Ha en tydlig första uppgift när arbetsdagen börjar."),
    week("studier", "Studier", "Läsning och korta fokuspass med luft inför inlämning.", [
      ["mon", "forenoon", ["Öppna kursplanen och välj nästa avsnitt", "book", 15, "10:00"]],
      ["tue", "afternoon", ["Läs ett avsnitt och markera en fråga", "book", 30]],
      ["thu", "forenoon", ["Skriv ett utkast i två korta pass", "work", 50, "10:00"]],
      ["fri", "afternoon", ["Gå igenom ett stycke och spara utkastet", "book", 25]],
      ["sun", "evening", ["Lägg fram material för nästa pass", "bag", 10]],
    ], "Avgränsa vad du vill göra under varje pass."),
    week("vardagsstruktur", "Vardagsstruktur", "Enkla rutiner för måltider, inköp och hemmet.", [
      ["all", "morning", ["Frukost vid köksbordet", "meal", 20]],
      ["mon", "evening", ["Se över maten till kommande dagar", "meal", 10]],
      ["wed", "afternoon", ["Handla det som finns på listan", "bag", 30]],
      ["sat", "forenoon", ["Sätt igång en omgång tvätt", "house", 10]],
      ["sun", "evening", ["Lägg fram kläder och nycklar", "bag", 10]],
    ], "Välj en fast plats för saker du brukar leta efter."),
    week("aterhamtning-energi", "Återhämtning och energihantering", "Pausutrymme och en lättare reservplan.", [
      ["weekdays", "morning", ["Välj vad som är viktigast i dag", "list", 5, "", "Stryk eller flytta en sak om dagen är full."]],
      ["weekdays", "afternoon", ["Lunch i en miljö som fungerar för dig", "meal", 30]],
      ["tue", "evening", ["Låt kvällen vara obokad", "pause"]],
      ["thu", "afternoon", ["Ta en lugn promenad eller sitt en stund", "walk", 15]],
      ["weekend", "forenoon", ["Frukost i din egen takt", "sun", 30]],
    ], "Planera också för en dag med mindre ork."),
  ],
  day: [
    list("day", "vanlig-vardag", "Vanlig vardag", "Hållpunkter runt mat, en huvuduppgift och kväll.", [
      ["Ät frukost och titta på dagens plan", "meal", 25, "08:00"], ["Gör ett första steg på huvuduppgiften", "work", 25, "09:30"],
      ["Ta en kort paus", "pause", 10, "09:55"], ["Ät lunch", "meal", 35, "12:00"], ["Samla det som ska med i morgon", "bag", 10, "18:00"],
      ["Gör något lugnt före läggdags", "moon", 25, "21:00"],
    ]),
    list("day", "skoldag", "Skoldag", "Tydlig ordning med rast och förberedelse.", [
      ["Packa väska, vattenflaska och nycklar", "bag", 10, "07:20"], ["Kom till klassrummet", "book", 15, "08:15"],
      ["Rast på en plats där det känns bra", "pause", 20, "10:10"], ["Ät lunch", "meal", 30, "11:45"],
      ["Plocka med dig det du behöver hem", "bag", 10, "14:40"], ["Mellanmål och egen stund", "meal", 25, "15:30"],
    ], true),
    list("day", "arbetsdag", "Arbetsdag", "Fokus, möten och tid för ett lugnt avslut.", [
      ["Öppna dagens arbetslista", "work", 10, "08:30"], ["Arbeta med en avgränsad uppgift", "work", 45, "09:00"],
      ["Sträck på dig eller hämta vatten", "pause", 10, "09:45"], ["Skriv vad som behöver tas upp på mötet", "list", 15, "10:30"],
      ["Ät lunch", "meal", 45, "12:00"], ["Spara arbetet och skriv nästa steg", "list", 10, "16:10"],
    ]),
    list("day", "studiedag", "Studiedag", "Korta läs- och skrivpass med utrymme mellan.", [
      ["Lägg fram material och välj ett avsnitt", "book", 10, "09:20"], ["Läs och skriv ner en fråga", "book", 25, "09:30"],
      ["Ta paus från skärmen", "pause", 10, "09:55"], ["Skriv ett kort utkast", "work", 25, "10:05"],
      ["Ät något", "meal", 30, "12:00"], ["Skriv vad du kan börja med nästa gång", "list", 5, "13:30"],
    ]),
    list("day", "hemmadag", "Hemmadag", "Mat, ett litet hemmapass och egen tid.", [
      ["Frukost vid bordet", "meal", 25, "09:00"], ["Samla disk vid diskhon", "spark", 10, "10:30"],
      ["Gå ut en stund eller öppna ett fönster", "walk", 20, "11:15"], ["Ät lunch", "meal", 30, "12:30"],
      ["Välj något trevligt för eftermiddagen", "house", 30], ["Lägg fram en sak till i morgon", "bag", 5, "19:00"],
    ]),
    list("day", "lag-energi", "Dag med låg energi", "Få hållpunkter och flera möjliga pauser.", [
      ["Drick något och ta fram enkel frukost", "meal", 10], ["Välj en sak som behöver bli gjord", "list", 5],
      ["Vila en stund", "pause", 15], ["Ät något som är lätt att ordna", "meal", 20], ["Lägg fram det du behöver i kväll", "moon", 5],
    ]),
    list("day", "manga-aktiviteter", "Dag med många aktiviteter", "Tid för förberedelse, resor och byten.", [
      ["Läs dagens tider och adresser", "list", 10, "07:45"], ["Packa det du behöver för förmiddagen", "bag", 15, "08:15"],
      ["Tid för resa och marginal", "walk", 35, "08:50"], ["Första bokade aktiviteten", "work", 45, "09:30"],
      ["Mat och utrymme att landa", "meal", 40, "12:00"], ["Byt plats i god tid", "walk", 35, "13:00"],
      ["Nästa bokade aktivitet", "list", 60, "14:00"], ["Ta en obokad stund efteråt", "pause", 20, "15:15"],
    ]),
  ],
  clean: [
    clean("minimum", "Minimum", "En kort runda med det viktigaste i kök och badrum.", { ambition: 0, minutes: 15, energy: "low" }),
    clean("lagom", "Lagom", "En grundrunda i tre rum med pausutrymme.", { ambition: 1, minutes: 45, rooms: ["kitchen", "bath", "living"] }),
    clean("grundligt", "Grundligt", "En veckoplan som fördelar momenten mellan rum.", { ambition: 2, minutes: 45, energy: "high", rooms: rooms.map(({ id }) => id), scope: "weekly" }),
  ],
  routine: [
    list("routine", "morgon-vuxna", "Morgonrutin för vuxna", "En enkel ordning från uppstigning till avfärd.", [
      ["Öppna gardinen och drick vatten", "sun", 3], ["Ät frukost", "meal", 15], ["Tvätta dig och borsta tänderna", "drop", 8],
      ["Klä på dig", "house", 5], ["Ta väska och nycklar", "bag", 3],
    ]),
    list("routine", "morgon-barn", "Morgonrutin för barn", "Korta synliga steg att följa tillsammans.", [
      ["Gå upp och öppna gardinen", "sun", 3], ["Ta på de kläder som ligger framme", "house", 5], ["Ät frukost", "meal", 15],
      ["Borsta tänderna", "drop", 2], ["Ta skor och ryggsäck", "bag", 5],
    ], true),
    list("routine", "kvallsrutin", "Kvällsrutin", "Små steg som förbereder nästa morgon.", [
      ["Lägg nycklar och väska på samma plats", "bag", 3], ["Lägg fram morgondagens kläder", "house", 5],
      ["Tvätta dig och borsta tänderna", "drop", 8], ["Välj en lugn stund", "moon", 15],
    ]),
    list("routine", "laggdags-barn", "Läggdagsrutin för barn", "Bildstöd för övergången till sängen.", [
      ["Välj en bok till sagan", "book", 3], ["Ta på pyjamas", "moon", 5], ["Gå på toaletten och borsta tänderna", "drop", 5],
      ["Lyssna på sagan", "book", 10], ["Släck lampan eller tänd nattlampan", "moon", 2],
    ], true),
    list("routine", "ivag-skola", "Komma iväg till skolan", "Packning, ytterkläder och avfärd.", [
      ["Titta på vad som står på skolschemat", "book", 3], ["Lägg vattenflaska och material i ryggsäcken", "bag", 5],
      ["Ta på skor och ytterkläder", "house", 5], ["Gå till den överenskomna mötesplatsen", "walk", 10],
    ], true),
    list("routine", "ivag-jobb", "Komma iväg till jobbet", "Checklista för saker, tider och väg ut.", [
      ["Se när du behöver gå hemifrån", "list", 2], ["Packa matlåda och vattenflaska", "meal", 5],
      ["Ta telefon, nycklar och arbetsväska", "bag", 3], ["Ta på skor och gå", "walk", 5],
    ]),
    list("routine", "efter-skolan", "Efter skolan", "Mellanmål och tid att landa före nästa sak.", [
      ["Ställ ryggsäcken på sin plats", "bag", 2], ["Ta fram ett mellanmål", "meal", 10],
      ["Välj en lugn aktivitet", "pause", 20], ["Titta på om något ska packas upp", "list", 5],
    ], true),
    list("routine", "studier-laxor", "Studier och läxläsning", "Avgränsa passet och gör det lätt att hitta tillbaka.", [
      ["Ta fram bara det material du behöver", "book", 5], ["Välj en uppgift att börja med", "list", 3],
      ["Arbeta en kort stund med det steget", "work", 15], ["Pausa och drick vatten", "pause", 5], ["Skriv nästa steg", "list", 3],
    ]),
    list("routine", "personlig-hygien", "Personlig hygien", "Förberedelser och steg som kan anpassas.", [
      ["Ta fram handduk och rena kläder", "house", 3], ["Välj dusch eller tvätt vid handfatet", "drop", 10],
      ["Borsta tänderna", "drop", 2], ["Lägg kläder i tvättkorgen", "bag", 3],
    ]),
    list("routine", "efter-kravande-dag", "Återhämtning efter en krävande dag", "En lågmäld övergång med flera möjliga stopp.", [
      ["Lägg ifrån dig väskan och byt miljö", "house", 5], ["Drick något eller ät ett mellanmål", "meal", 10],
      ["Välj en lugn plats en stund", "pause", 15], ["Känn efter vad som får vänta till i morgon", "list", 5],
    ]),
    list("routine", "morgon-lag-energi", "Morgonrutin vid låg energi", "En kort reservrutin vid färre marginaler.", [
      ["Sätt dig upp och drick vatten", "sun", 3], ["Ta fram något enkelt att äta", "meal", 10],
      ["Borsta tänderna och ta på bekväma kläder", "drop", 7], ["Välj ett steg som räcker för nu", "list", 3],
    ]),
  ],
};

export function publicTemplate(kind: PlannerKind, id: string | null) {
  return templates[kind].find((template) => template.id === id);
}
