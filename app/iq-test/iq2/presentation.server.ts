import "server-only";
import { publicQuestion } from "./bank.server";
import { CURRENT_PRESENTATION, PREVIOUS_PRESENTATION } from "./order";
import type { BankItem, Presentation, Question, Tone } from "./types";

type Design = { prompt: string; presentation: Presentation; names?: Record<string,string> };
const people = { A:"Anna", B:"Bertil", C:"Clara", D:"David", E:"Erik" };
const designs: Record<string, Design> = {
  "numeric-1": { prompt:"Vilket tal kommer härnäst?", presentation:{kind:"sequence",numbers:["4","7","10","13","?"]} },
  "numeric-2": { prompt:"Vad saknas?", presentation:{kind:"sequence",numbers:["2","5","10","17","26","?"]} },
  "numeric-4": { prompt:"Samma symbol har samma värde.", presentation:{kind:"equations",givens:["○ + △ = 13","○ − △ = 5"],target:"○ × △ = ?"} },
  "numeric-6": { prompt:"Samma symbol har samma värde.", presentation:{kind:"equations",givens:["○ + △ = 11","△ + □ = 13","□ + ○ = 16"],target:"○ × □ − △ = ?"} },
  "numeric-7": { prompt:"Vad är f(6)?", presentation:{kind:"conditions",introduction:"Maskinen följer en regel för positiva heltal.",conditions:["f(x + y) = f(x) + f(y) + 2xy","f(1) = 3"]} },
  "numeric-8": { prompt:"Vad blir produkten av talen i det sista paret?", presentation:{kind:"conditions",introduction:"Ett talpar ersätts i varje steg enligt regeln:",conditions:["(a, b) → (a + b, a − b)","Från (3, 1) görs sex steg."]} },
  "verbal-1": { prompt:"Komplettera analogin", presentation:{kind:"analogy",first:["Fågel","Bo"],second:"Bi"} },
  "verbal-2": { prompt:"Komplettera analogin", presentation:{kind:"analogy",first:["Termometer","Temperatur"],second:"Våg"} },
  "verbal-4": { prompt:"Vilket par har samma relation?", presentation:{kind:"statement",text:"Fordon – cykel"} },
  "verbal-5": { prompt:"Komplettera analogin", presentation:{kind:"analogy",first:["Premiss","Slutsats"],second:"Råvara"} },
  "verbal-7": { prompt:"Vilken formulering betyder samma sak?", presentation:{kind:"statement",text:"”Inte alla förslag saknar stöd.”"} },
  "verbal-8": { prompt:"Vilken omformulering bevarar påståendets innebörd?", presentation:{kind:"statement",text:"”Endast den som har granskat båda versionerna kan bedöma om ändringen är en förbättring.”"} },
  "logic-1": { prompt:"Vad måste stämma?", presentation:{kind:"conditions",conditions:["Alla som bor i huset har en nyckel.","Liv bor i huset."]} },
  "logic-2": { prompt:"Vad måste stämma?", presentation:{kind:"conditions",conditions:["Inga röda brickor är runda.","Alla brickor i lådan är röda."]} },
  "logic-3": { prompt:"Vad måste stämma?", presentation:{kind:"conditions",conditions:["Om sensorn aktiveras tänds lampan.","Lampan är släckt."]} },
  "logic-4": { prompt:"Vem står på plats tre?", presentation:{kind:"conditions",introduction:"Fyra personer står i en rad.",conditions:["Anna står före Clara.","Bertil står direkt efter Anna.","David står före Anna."]}, names:people },
  "logic-5": { prompt:"Vilket påstående måste stämma?", presentation:{kind:"conditions",conditions:["Exakt en av A och B är på.","Om A är på är C på.","Om C är på är B av."]} },
  "logic-6": { prompt:"Vem sitter längst till höger?", presentation:{kind:"conditions",introduction:"Fem personer sitter i en rad.",conditions:["Clara sitter i mitten.","Anna sitter till vänster om Bertil.","David sitter direkt till höger om Bertil.","Erik sitter inte ytterst."]}, names:people },
  "logic-7": { prompt:"Vilka är sanna?", presentation:{kind:"conditions",introduction:"Exakt två av fyra påståenden är sanna.",conditions:["A säger: B är sant.","B säger: C är falskt.","C säger: A och D har olika sanningsvärden.","D säger: A är falskt."]} },
  "logic-8": { prompt:"Vilken modul måste vara sist?", presentation:{kind:"conditions",introduction:"Sex moduler A–F ska ordnas.",conditions:["A före D före F.","C exakt två platser efter B.","E intill D och efter B.","A får inte vara först."]} },
};

const tones: Record<string,Tone> = {
  "abstract-2":"emerald", "abstract-3":"amethyst", "abstract-5":"teal", "abstract-7":"copper",
  "spatial-2":"teal", "spatial-3":"copper", "spatial-5":"amethyst", "spatial-6":"emerald", "spatial-8":"teal",
};

export function designQuestion(item: BankItem, version: string): Question {
  const question = publicQuestion(item);
  if (version !== CURRENT_PRESENTATION && version !== PREVIOUS_PRESENTATION) return question;
  const design = designs[item.id];
  const result: Question = { ...question, tone:tones[item.id] ?? "cobalt" };
  if (version === CURRENT_PRESENTATION) {
    if (item.area === "numeric") result.emphasis = "numeric";
    if (item.memory?.mode === "reverse") {
      result.emphasis = "reverse";
      result.prompt = "Ange siffrorna i OMVÄND ordning.";
    }
  }
  if (!design) return result;
  const presentation = design.presentation;
  return {
    ...result, prompt:design.prompt, presentation,
    ...(item.id === "numeric-2" ? {hint:"Skillnaderna ökar med samma tal varje gång."}:{}),
    options: question.options.map(option => option.kind === "text" && design.names ? {kind:"text",text:design.names[option.text] ?? option.text} : option),
  };
}
