import type { Bar, Report } from "./report";
import type { Domain } from "./score";

export const palette = {
  E:["#A54632","#F8E8DE"], O:["#23629B","#E6EFF9"], C:["#147164","#E0F1E9"],
  A:["#815182","#F2E9F3"], N:["#935D16","#FAEFD6"]
};
export const hue=(bar:Bar)=>palette[bar.code[0] as Domain];
export const rounded=(bar:Bar)=>String(Math.round(bar.scale));
export const abbr=["E","Ö","S","T","R"];
export const title="Din personlighet i sin helhet";
export const shortTitle="PERSONA – DIN PROFIL I KORTHET";
export const guide="Poängen går från 0 till 100. Mitten är 50. De visar var dina svar hamnar på varje skala och säger ingenting om din placering bland andra. Små skillnader är sällan värda att fästa sig vid.";
export const note="Den svenska arbetsöversättningen av Johnsons IPIP-NEO-120 är under granskning. Tolkningarna utgår från din egen beskrivning och ger ingen diagnos.";
export const letters="ABCDEFGHIJ";
// Subpixel trigonometry differs between the server and some browsers.
const fixed=(n:number)=>Math.round(n*10000)/10000;
export const point=(i:number,r:number)=>[fixed(100+r*Math.sin(2*Math.PI*i/5)),fixed(100-r*Math.cos(2*Math.PI*i/5))] as const;
export const polygon=(bars:Bar[],level?:number)=>bars.map((b,i)=>point(i,.75*(level??b.scale)));
export const groups=(r:Report)=>r.overview.bars.map(d=>({d,items:r.sections[1].blocks.filter(b=>b.bars![0].code[0]===d.code)}));
const tendencies:Partial<Record<Bar["code"],[string,string]>>={
  E1:["Tid att lära känna någon","Lätt att få kontakt"], E2:["Helst mindre sällskap","Trivs i stora sällskap"],
  E3:["Ger andra första ordet","Tar gärna ledningen"],E4:["Lugnare vardagstempo","Många aktiviteter"],E5:["Föredrar det förutsägbara","Söker spänning"],E6:["Lågmäld glädje","Nära till skratt"],
  O1:["Utgår från det konkreta","Livlig fantasi"],O2:["Mindre intresse för konst","Stort konstintresse"],O3:["Mindre fokus på känslor","Uppmärksam på känslor"],
  O4:["Trivs med rutiner","Söker omväxling"],O5:["Vill ha konkreta exempel","Utforskar idéer"],
  C1:["Tvekar inför uppgifter","Tror på sin förmåga"],C2:["Låter saker ligga framme","Vill ha ordning"],C3:["Omprövar åtaganden","Håller hårt på löften"],
  C4:["Avgränsar insatsen","Lägger gärna extra tid"],C5:["Trögt att komma igång","Fullföljer planer"],C6:["Snabb till beslut","Tänker efter före beslut"],
  A1:["Väntar med förtroende","Litar gärna på andra"],A2:["Ser till egen vinning","Värnar rättvisa villkor"],A3:["Värnar egen tid","Ställer gärna upp"],
  A4:["Beredd att ta strid","Undviker hårda ord"],A5:["Lyfter egna insatser","Tonar ned sin insats"],A6:["Mer distans till bekymmer","Berörs av andras situation"],
  N1:["Oroar sig sällan","Oro inför ovisshet"],N2:["Långt till ilska","Nära till irritation"],N3:["Få tunga stunder","Tunga stunder"],N4:["Bekväm med uppmärksamhet","Tvekar inför att synas"],N5:["Håller ofta igen","Svårt att sluta i tid"],N6:["Lugn under press","Känner av press tidigt"]
};
export const takeaways=(r:Report)=>[
  {name:r.traits.length?"Framträdande drag":"Din svarsfördelning",items:r.traits.length?r.traits.map(b=>tendencies[b.code]?.[b.scale>50?1:0]??b.name):["Samtliga tolkade delområden ligger nära mitten."]},
  {name:r.traits.length?"Styrkor att använda":"Utforska dina styrkor",items:r.sections[2].blocks.map(b=>b.title)},
  {name:r.traits.length?"Nästa steg":"Utveckling",items:r.sections[3].blocks.slice(0,2).map(b=>b.body)}
];
