import { facetNames, questions, type Facet } from "./bank";
import { complete, domainCodes, domains, facetCodes, reportVersion } from "./score";
import { direction, interpret, type Topic } from "./pairs";
import { readings } from "./interpretations";
import { strengths } from "./strengths";
import { chapters } from "./settings";

import { overview, rank, type Overview } from "./overview";

export type Bar = {name:string; scale:number};
export type Block = {title:string; body:string; bars?:Bar[]; note?:string; opportunity?:string; caution?:string; conditional?:boolean};
export type Chapter = {title:string; intro:string; blocks:Block[]};
export type Report = {sample?:boolean; reportVersion:string; questionVersion:string; scoringVersion:string; overview:Overview; sections:Chapter[]};
export function buildReport(answers:unknown): Report {
  const p = complete(answers), free = overview(p);
  const bar = (code:Facet) => ({name:facetNames[code],scale:p.facets[code].scale});
  const evidence = (key:Topic): Block => {
    const r=interpret(p,key);
    return {title:r.title,body:r.text,bars:r.codes.map(bar),note:r.experiment};
  };
  const ranked = facetCodes.filter((c): c is Exclude<Facet,"O6"> => c!=="O6" && direction(p.facets[c].scale)!==0).sort((a,b)=>rank(p.facets[a],p.facets[b]));
  const allNeutral = (answers as number[]).every(a=>a===3);
  const central = (c:Facet) => {
    if(allNeutral)return "";
    const group = questions.flatMap((q,i)=>q.facet===c ? [(answers as number[])[i]] : []);
    if(group.every(x=>x===3))return "Du valde mittalternativet fyra gånger.";
    const values=questions.flatMap((q,i)=>q.facet===c ? [q.reverse?6-(answers as number[])[i]:(answers as number[])[i]] : []);
    if(Math.max(...values)-Math.min(...values)>=3)return "Din placering nära mitten rymmer svar som pekar åt olika håll.";
    return "Summan ligger i mittområdet och ger svagt stöd för en bestämd riktning.";
  };
  const facets: Block[] = domainCodes.flatMap(d=>facetCodes.filter(c=>c[0]===d).map(c=>{
    const [definition,low,question,high]=readings[c], sign=direction(p.facets[c].scale);
    const [reading,opportunity,caution]=sign>0 ? high : low;
    const base={title:facetNames[c],bars:[bar(c)],note:domains[d]+" · "+p.facets[c].raw+" av 20 råpoäng"};
    if(c==="O6") return {...base,body:definition+" "+(sign?reading:central(c))+" Resultatet ger inget säkert besked om svensk politisk hemvist eller personlig moral.",note:question};
    if(!sign) return {...base,body:(definition+" "+central(c)).trim(),note:question,
      opportunity:high[1],caution:low[2],conditional:true};
    return {...base,body:definition+" "+reading,opportunity,caution};
  }));
  function highlights(kind:"strength"|"difficulty"): Block[] {
    const strength=kind==="strength";
    if(!ranked.length)return [{
      title:strength?"Vad brukar andra be dig om?":"Var går det åt extra kraft?",
      body:strength?"Ingen av de tolkade fasetterna ligger tydligt utanför mittområdet. Leta efter två tillfällen när andra bad dig om samma slags hjälp. Vad gjorde du som underlättade för dem?":
        "Det finns för lite stöd för att välja ett särskilt utvecklingsområde. Välj en återkommande situation där du ofta behöver mer tid än du tänkt.",
      note:strength?"Fråga en person som var där vilken del av din insats som spelade störst roll.":"Skriv ned vad du gjorde precis innan det tog emot. Pröva ett mindre första steg nästa gång.",
    }];
    const selected:typeof ranked=[];
    for(const c of ranked) if(!selected.some(f=>f[0]===c[0]) && selected.length<3)selected.push(c);
    return selected.map(c=>{
      const side=p.facets[c].raw>12 ? 1 : 0;
      const [title,body]=strengths[c][side];
      if(strength)return {title,body,bars:[bar(c)],note:readings[c][2]};
      return {title:facetNames[c],bars:[bar(c)],body:actions[c][side],
        note:readings[c][side?3:1][2]};
    });
  }
  function section(index:number,intro:string,blocks:Block[]):Chapter {return {title:chapters[index],intro,blocks};}
  const contrasts = (["pace","change","support"] as Topic[]).map(interpretKey=>interpret(p,interpretKey)).sort((a,b)=>b.weight-a.weight);
  const practice = ranked.slice(0,2).map((c,i)=>{
    const side=p.facets[c].raw>12 ? 1 : 0;
    const aim=strengths[c][side][0].toLowerCase();
    return {
      title:(i?"Andra veckan · ":"Första veckan · ")+facetNames[c],bars:[bar(c)],
      body:i?"Välj en återkommande situation där du vill pröva att "+aim+". Be en person som känner dig väl beskriva vad du brukar göra i den situationen. Gör ett eget försök och fråga vad personen lade märke till den här gången.":
        "Prova att "+aim+" vid två tillfällen. Börja i ett sammanhang där du känner dig trygg. Skriv ned vad du gjorde och hur det gick. Välj sedan ett sammanhang där samma sak brukar vara svårare.",
      note:i?"Jämför dina egna anteckningar med det den andra såg. Vad vill du göra igen?":"Vilken skillnad gjorde sammanhanget för hur mycket tid eller ork som gick åt?",
    };
  });
  const guide=allNeutral?"Du valde mittalternativet på samtliga frågor. Alla fasetter får därför samma poäng. Läs exemplen som två tänkbara lägen att jämföra. ":
    "Vid mittvärden får du exempel från varsin ände av skalan att fundera över. ";
  const sections=[
    section(0,"Varje dimension bygger på 24 svar och kan ge 24 till 120 råpoäng. De fem skalorna står för olika saker. Läs dem var för sig innan du jämför dem.",[...free.bars.map(b=>({title:b.name,body:b.text,bars:[b],note:b.raw+" av 120 råpoäng"})),
      {title:"När två drag möts",body:"Läs "+free.bars[0].name.toLowerCase()+" tillsammans med "+free.bars[3].name.toLowerCase()+". Att söka kontakt och att anpassa sig till andra är olika sidor av ett samtal. "+(p.dimensions.E.scale>=62.5 && p.dimensions.A.scale<=37.5?"Du kan gärna ta plats och samtidigt hålla fast vid det du själv vill.":p.dimensions.E.scale<=37.5 && p.dimensions.A.scale>=62.5?"Du kan ge stort utrymme åt andra utan att själv vilja stå i centrum.":"Lägg märke till om den som oftast inleder ett samtal också är den som först föreslår en kompromiss."),bars:[free.bars[0],free.bars[3]]}]),
    section(1,"Sex fasetter hör till varje dimension. Fyra svar ger mellan 4 och 20 råpoäng per fasett. Små skillnader är osäkra. "+guide,facets),
    section(2,"Här är sätt att använda några av de sidor som framträder tydligast i dina svar. Leta efter egna exempel innan du drar slutsatser.",highlights("strength")),
    section(3,"Samma tendens kan få olika följder beroende på vad situationen kräver. Pröva ett av förslagen nästa gång en liknande situation uppstår.",highlights("difficulty")),
    section(4,"Tänk på en nära relation när du läser. Den andra personens upplevelse behöver du fråga om.",["contact","disagreement","joint"].map(k=>evidence(k as Topic))),
    section(5,"Jämför ett eget projekt med ett uppdrag där flera personer delar på arbetet.",["structure","lead","drive"].map(k=>evidence(k as Topic))),
    section(6,"Välj en vecka när du hade mycket att göra. Dina svar beskriver hur det brukar kännas och kan inte avgöra hur mycket belastning du tål.",[evidence("pressure"),evidence("recovery")]),
    section(7,"Välj ett försök som passar din vardag. Bestäm i förväg hur du ska märka om det gav något.",[...practice,{
      title:"Följ upp en vanlig dag",body:"Välj en situation från relations- eller arbetskapitlet. Skriv först vad du väntar dig ska hända. Efteråt skriver du vad du faktiskt gjorde och hur andra svarade.",
      note:"Behåll det som hjälpte. Om en tolkning inte stämmer, skriv ned ett motexempel och vilka omständigheter som gjorde skillnad."}]),
    section(8,"De här paren visar hur två olika sidor kan märkas samtidigt. Sambanden är tolkningsförslag och ska inte läsas som bevis för orsak och verkan.",contrasts.map(r=>({
      title:r.title,bars:r.codes.map(bar),body:r.text,note:r.experiment}))),
  ];
  return {reportVersion,questionVersion:p.questionVersion,scoringVersion:p.scoringVersion,overview:free,sections};
}

const actions:Record<Exclude<Facet,"O6">,[string,string]> = {
  E1:["Följ upp ett första möte med en fråga om något personen berättade.","Låt den du möter bestämma hur personligt nästa samtalsämne blir."],
  E2:["Välj en person att prata med före nästa större träff.","Boka en stund på tu man hand med den du helst vill hinna lyssna på."],
  E3:["Säg din första idé innan gruppen hunnit välja riktning.","Låt två andra lägga fram förslag innan du berättar vad du föredrar."],
  E4:["Lägg tio minuter mellan aktiviteter och jämför med en dag utan luckor.","Lämna en lucka efter dagens mest intensiva aktivitet."],
  E5:["Pröva en ny väg hem på en dag när du har gott om tid.","Bestäm i förväg vilken konsekvens som skulle få dig att avstå."],
  E6:["Nämn en liten sak du uppskattade innan du lämnar ett möte.","Fråga vilken invändning som fortfarande finns kvar efter ett positivt besked."],
  O1:["Rita två tänkbara slut på en uppgift innan du väljer väg.","Välj en idé som kan provas på en kvart. Parkera resten på papper."],
  O2:["Be någon visa en detalj de tycker om i en bild och säg vad du själv ser.","Gör ett första utkast utan att ändra formgivningen under tiden."],
  O3:["Pausa efter ett viktigt besked och försök namnge en känsla.","Fråga om du uppfattat den andras känsla rätt innan du svarar."],
  O4:["Byt ut ett enda steg i en välbekant uppgift.","Ge den nuvarande metoden tre försök innan du byter igen."],
  O5:["Fråga vilken princip som gör att en viss lösning fungerar.","Avsluta ett resonemang med ett exempel som går att testa i dag."],
  C1:["Gör ett grovt första försök och be om återkoppling på en enda del.","Be om en andra bedömning innan du uppskattar tiden för en ny uppgift."],
  C2:["Välj en gemensam yta att återställa innan du går.","Prova att börja innan allt runt dig är i perfekt ordning."],
  C3:["Bekräfta nästa löfte med datum och hör av dig vid första förändringen.","Gå igenom ett åtagande som blivit större och be om en ny tidsram."],
  C4:["Be beställaren visa ett exempel på vad som räcker.","Sätt en sluttid för finjusteringen och be om respons när tiden är ute."],
  C5:["Gör bara den första delen av en uppgift i fem minuter.","Kontrollera om dagens plan fortfarande leder till det resultat du vill nå."],
  C6:["Vänta till nästa morgon med ett beslut som är svårt att göra om.","Sätt en kort tidsgräns för ett val som lätt går att ändra."],
  A1:["Låt någon sköta en liten uppgift med en gemensam avstämning.","Sammanfatta vad ni kom överens om innan ni skiljs åt."],
  A2:["Berätta öppet vad du själv vinner på ett förslag och be om invändningar.","Nämn ett eget önskemål samtidigt som du beskriver vad som känns rättvist."],
  A3:["Fråga om någon vill ha hjälp med en tydligt avgränsad sak.","Ta reda på hur lång tid hjälpen kräver innan du tackar ja."],
  A4:["Sänk tempot och återge den andras poäng innan du ger ditt svar.","Nämn en sak du fortfarande inte håller med om innan samtalet tar slut."],
  A5:["Namnge en annan persons insats när du presenterar ett gemensamt resultat.","Beskriv exakt vad du bidrog med i den senaste uppgiften."],
  A6:["Fråga vad som var svårast och vänta med lösningar tills du fått svar.","Fråga vad som skulle hjälpa just nu och välj en rimlig gräns för din insats."],
  N1:["Fråga vilken risk en mer tveksam person ser i ditt förslag.","Skriv ned en farhåga och vilken ny information som skulle ändra din bedömning."],
  N2:["Berätta om något litet som stör dig innan det hinner upprepas.","Vänta med svaret tills du kan beskriva händelsen utan att tillskriva någon en avsikt."],
  N3:["Berätta för en närstående hur en ovanligt tung dag märks hos dig.","Beskriv ett bakslag med konkreta verb och stryk omdömen om dig som person."],
  N4:["Ge den som inte sagt något ett sätt att svara efter mötet.","Förbered en enkel öppningsfråga inför nästa möte."],
  N5:["Fråga vad som gör ett val svårt för den andra innan du ger råd.","Bestäm en naturlig stoppunkt innan du börjar med något som brukar dra ut på tiden."],
  N6:["Lägg in en avstämning av arbetsmängden även en dag då allt känns lugnt.","När kraven hopar sig, be om hjälp att välja vad som kan vänta till i morgon."],
};
