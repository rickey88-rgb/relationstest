import { activity, days, newSchedule, type Activity } from "./model";

export const rooms = [
  { id: "kitchen", label: "Kök", color: "sand", tasks: [
    ["Samla disk vid diskhon", 3, 0], ["Töm soporna och byt påse", 3, 0], ["Torka av en fri arbetsyta", 3, 0],
    ["Diska eller fyll diskmaskinen", 6, 1], ["Torka diskhon och spishällen", 5, 1], ["Sopa golvet runt matplatsen", 5, 1],
    ["Torka av handtag och skåpsluckor", 6, 2], ["Våttorka golvet", 8, 2], ["Torka en hylla i kylskåpet", 7, 2],
  ] },
  { id: "bath", label: "Badrum", color: "blue", tasks: [
    ["Lägg smutstvätten i korgen", 2, 0], ["Torka av handfatet", 3, 0], ["Borsta toaletten och torka sitsen", 5, 0],
    ["Byt handduk och töm papperskorgen", 3, 1], ["Torka spegeln", 3, 1], ["Sopa eller dammsug golvet", 5, 1],
    ["Torka av duschväggarna", 8, 2], ["Våttorka golvet runt toaletten", 7, 2],
  ] },
  { id: "bed", label: "Sovrum", color: "violet", tasks: [
    ["Lägg smutsiga kläder i tvättkorgen", 3, 0], ["Gör fri plats på sängbordet", 4, 0],
    ["Bädda sängen", 4, 1], ["Torka av sängbordet", 3, 1], ["Dammsug den fria golvytan", 6, 1],
    ["Byt lakan och örngott", 9, 2], ["Dammsug under sängen där det går", 7, 2],
  ] },
  { id: "living", label: "Vardagsrum", color: "sage", tasks: [
    ["Bär glas och muggar till köket", 3, 0], ["Samla lösa saker i en korg", 4, 0],
    ["Vik filtar och lägg kuddar på plats", 3, 1], ["Torka av soffbordet", 4, 1], ["Dammsug runt soffan", 7, 1],
    ["Torka en hylla och TV-bänken", 6, 2], ["Dammsug soffan mellan dynorna", 8, 2],
  ] },
  { id: "hall", label: "Hall", color: "rose", tasks: [
    ["Ställ undan skorna från gången", 3, 0], ["Lägg nycklar och lösa saker på en plats", 3, 0],
    ["Häng upp jackorna", 4, 1], ["Skaka dörrmattan utomhus", 4, 1], ["Dammsug hallgolvet", 5, 1],
    ["Torka av ytterdörrens handtag", 3, 2], ["Våttorka golvet vid entrén", 6, 2],
  ] },
  { id: "laundry", label: "Tvätt", color: "sand", tasks: [
    ["Samla smutstvätt i en korg", 3, 0], ["Sortera en omgång tvätt", 4, 0],
    ["Fyll maskinen och starta tvätten", 5, 1], ["Häng eller torka ren tvätt", 7, 1], ["Vik en omgång torra kläder", 8, 1],
    ["Lägg vikta kläder på plats", 8, 2], ["Torka av ytan där du sorterar", 5, 2],
  ] },
] as const;

export type Room = typeof rooms[number]["id"];
export type CleaningOptions = { rooms: Room[]; minutes: number; energy: "low" | "medium" | "high"; ambition: 0 | 1 | 2; scope: "once" | "weekly"; breaks: boolean };
export const ambitions = ["Minimum", "Lagom", "Grundligt"] as const;
export const defaultCleaning: CleaningOptions = { rooms: ["kitchen", "bath"], minutes: 25, energy: "medium", ambition: 1, scope: "once", breaks: true };

export function cleaningSchedule(options: CleaningOptions) {
  const schedule = newSchedule("clean", options.scope === "weekly" ? "Veckostädning" : `Städschema – ${ambitions[options.ambition]}`);
  const selected = rooms.filter(({ id }) => options.rooms.includes(id));
  const items: Activity[] = [];
  const pauseEvery = options.energy === "low" ? 10 : options.energy === "high" ? 25 : 16;
  const pauseLength = options.energy === "low" ? 3 : 2;
  let sincePause = 0;
  let remaining = options.minutes;

  function append(title: string, minutes: number, room: typeof rooms[number], day: typeof days[number]["id"]) {
    if (options.breaks && sincePause >= pauseEvery && remaining >= minutes + pauseLength) {
      items.push(activity({ title: "Ta en kort paus", icon: "pause", color: "violet", minutes: pauseLength, day }));
      remaining -= pauseLength;
      sincePause = 0;
    }
    if (minutes > remaining) return;
    items.push(activity({ title, minutes, note: room.label, icon: room.id === "laundry" ? "bag" : "spark", color: room.color, day }));
    sincePause += minutes;
    remaining -= minutes;
  }

  function shortlist(room: typeof rooms[number]) {
    return room.tasks.filter(([, minutes, level]) => level <= options.ambition && (options.energy !== "low" || minutes <= 6 || level === 0));
  }

  if (options.scope === "weekly") {
    selected.forEach((room, index) => {
      remaining = options.minutes;
      sincePause = 0;
      for (const [title, minutes] of shortlist(room)) append(title, minutes, room, days[index].id);
    });
  } else {
    const lists = selected.map((room) => ({ room, tasks: shortlist(room) }));
    for (let step = 0; step < Math.max(0, ...lists.map(({ tasks }) => tasks.length)); step++) {
      for (const { room, tasks } of lists) {
        const task = tasks[step];
        if (task) append(task[0], task[1], room, "mon");
      }
    }
  }

  return { ...schedule, cleaning: options.scope, items };
}
