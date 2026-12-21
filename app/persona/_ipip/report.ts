import { facetNames, type Facet } from "./bank";
import { complete, domainCodes, facetCodes, reportVersion, type Domain } from "./score";
import { direction, interpret, topics, type Topic } from "./pairs";
import { readings } from "./interpretations";
import { strengths } from "./strengths";
import { chapters } from "./settings";
import { overview, rank, type Overview } from "./overview";
import { synthesis } from "./synthesis";

export type Bar = {code:Facet|Domain;name:string;scale:number};
export type Block = {title:string;body:string;bars?:Bar[];note?:string;open?:boolean};
export type Chapter = {title:string;intro:string;blocks:Block[]};
export type Report = {sample?:boolean;reportVersion:string;questionVersion:string;scoringVersion:string;
  overview:Overview;sections:Chapter[];summary:string;traits:Bar[];portrait:string[]};
type Axis=Exclude<Facet,"O6">;
const labels={...facetNames,O3:"Känsloupplevelser",O6:"Värderingar",N5:"Impulser",C1:"Tilltro till egen förmåga"};
const anchors:Record<Domain,[string,string,string]>={
  E:["Du föredrar ofta ett lugnare socialt sammanhang med färre intryck.","Se hur din lust att umgås förhåller sig till ditt tempo och hur gärna du tar initiativ.","Du söker dig gärna till människor och aktiviteter där mycket händer."],
  O:["Du tar gärna avstamp i sådant du känner igen och kan använda direkt.","Din placering är nära mitten. Titta särskilt på skillnaden mellan att pröva en tanke och att ändra en vana.","Du ger nya erfarenheter, intryck och idéer stort utrymme."],
  C:["Du lämnar utrymme för att ändra både arbetsgång och ambitionsnivå längs vägen.","Se hur det går till när du tar dig an en uppgift, från att planera till att faktiskt avsluta den.","Du lägger stor vikt vid att planera, ta ansvar och få arbetet gjort."],
  A:["Du ger egna intressen utrymme och är mer selektiv med när du anpassar dig.","Här ryms både det förtroende du ger andra och hur du agerar när ni är oense.","Du lägger stor vikt vid hänsyn och vill gärna hitta en väg framåt tillsammans."],
  N:["Oro, irritation och press tar förhållandevis liten plats i dina svar.","Jämför hur du reagerar inför en oviss händelse med hur det känns när du väl står mitt i den.","Du reagerar ofta starkt när något känns ovisst eller när flera krav sammanfaller."],
};
export function buildReport(answers:unknown):Report {
  const p=complete(answers), free=overview(p);
  const bar=(c:Facet):Bar=>({code:c,name:labels[c],scale:p.facets[c].scale});
  const side=(c:Facet)=>p.facets[c].raw>12?1:0;
  const ranked=facetCodes.filter((c):c is Axis=>c!=="O6" && !!direction(p.facets[c].scale))
    .sort((a,b)=>rank(p.facets[a],p.facets[b]));
  const flat=(answers as number[]).every(v=>v===3);
  const {summary,paragraphs}=synthesis(p,ranked,flat);
  const facets=domainCodes.flatMap(d=>facetCodes.filter(c=>c[0]===d).map(c=>{
    const [meaning,lo,mid,hi,withCode,lower,question,higher]=readings[c];
    const v=direction(p.facets[c].scale), w=c==="O6"?0:direction(p.facets[withCode].scale);
    return {title:labels[c],body:meaning+" "+(v>0?hi:v<0?lo:mid),bars:[bar(c)],
      note:w>0?higher:w<0?lower:question};
  }));
  function distinct(list:Axis[],max:number) {
    const result:Axis[]=[];
    for(const c of list) if(result.length<max&&!result.some(f=>f[0]===c[0]))result.push(c);
    for(const c of list) if(result.length<max&&!result.includes(c))result.push(c);
    return result;
  }
  const main=distinct(ranked,3);
  const focus=distinct([...ranked.filter(c=>!main.includes(c)),...main],3);
  const gifts:Block[]=main.map(c=>{
    const [title,body]=strengths[c][side(c)];
    return {title,body,bars:[bar(c)],note:followUp[c][0]};
  });
  const steps:Block[]=focus.map(c=>({title:labels[c],body:actions[c][side(c)],note:followUp[c][1],bars:[bar(c)]}));
  if(!main.length){
    gifts.push({title:"Vad brukar andra be dig om?",body:"Ingen enskild styrka sticker ut i svaren. Tänk på två tillfällen när någon bad dig om samma slags hjälp. Vad gjorde du som underlättade för dem?",note:"Fråga den som var där vilken del av din insats som spelade störst roll."});
    steps.push({title:"Var går det åt extra kraft?",body:"Det finns för lite stöd för att välja ett särskilt utvecklingsområde. Välj en återkommande situation där du behöver mer tid än du tänkt.",note:"Vad hände precis innan det tog emot?"});
  }
  const candidates=topics.map(key=>interpret(p,key)).sort((a,b)=>b.weight-a.weight);
  const used=new Set<Topic>();
  function choose(pool:Topic[],count:number,allowOpen=true) {
    const axes=new Set<Facet>();
    const blocks:Block[]=[];
    for(const r of candidates) {
      if(blocks.length===count)break;
      if(used.has(r.key)||!pool.includes(r.key)||r.codes.some(c=>axes.has(c)))continue;
      if(r.weight<3&&(!allowOpen||blocks.length>0))continue;
      r.codes.forEach(c=>axes.add(c));used.add(r.key);
      blocks.push({title:r.title,bars:r.codes.map(bar),body:r.text,note:r.experiment,open:r.weight<3});
    }
    return blocks;
  }
  const social=choose(["contact","disagreement","joint","invitation","listening","repair","feelings"],3);
  const work=choose(["structure","lead","drive","standard","method","trust","credit","visibility"],3);
  const stress=choose(["pressure","recovery","load","paceLoad","mood","outlook"],3);
  const contrast=choose(topics,3,false);
  if(!contrast.length)contrast.push(...choose(["pace","change","support","spark","taste","invention"],1));
  const practice:Block[]=ranked.filter(c=>!focus.includes(c)).concat(focus).slice(0,2).map((c,i)=>({
    title:(i?"Vecka två · ":"Vecka ett · ")+labels[c],
    body:(i?"Välj en person som känner dig väl och berätta vad du vill prova. ":"Välj en vardagssituation som du vet kommer tillbaka den här veckan. ")+
      (focus.includes(c)?strengths[c][side(c)][1]:actions[c][side(c)]),
    note:i?"Be personen berätta vad som blev annorlunda. Vad vill du själv fortsätta med?":"Skriv ned vad du gjorde och hur det gick. Gör ett andra försök och ändra en sak.",
  }));
  if(practice.length<2)practice.push({title:practice.length?"Vecka två · Pröva igen":"Två veckor med samma fråga",
    body:"Välj ett samtal du har varje vecka. Lägg märke till vem som tar initiativ och vad ni hinner komma överens om. Nästa gång, börja med att fråga vad den andra vill hinna prata om.",
    note:"Vad fick mer utrymme den andra gången och vad saknade du?"});
  function section(i:number,intro:string,blocks:Block[]):Chapter {
    return {title:i===1?"Personlighetens 30 delområden":chapters[i],intro,blocks};
  }
  function dimensionText(b:Overview["bars"][number]){
    const band=b.scale>=62.5?2:b.scale<=37.5?0:1;
    const group=ranked.filter(c=>c[0]===b.code);
    const top=group[0],opposite=group.find(c=>side(c)!==side(top));
    if(top&&opposite)return [top,opposite].map(c=>readings[c][side(c)?3:1].split(". ")[0]+".").join(" ");
    return anchors[b.code][band];
  }
  const sections=[
    section(0,"Läs från mitten av figuren och utåt. Varje punkt visar ett eget drag på skalan 0–100. Formen beskriver hur dina svar fördelar sig.",free.bars.map(b=>({
      title:b.name,bars:[b],body:dimensionText(b)
    }))),
    section(1,"Varje färg samlar sex delområden. Fyra svar ligger bakom varje värde. Följ en rad för att se var dina svar hamnar mellan skalans ändpunkter.",facets),
    section(2,"Här kan du använda det som framträder i dina svar. Tänk på vem som har nytta av din insats och i vilka situationer den gör skillnad.",gifts),
    section(3,"Välj en situation där du vill få ett annat resultat. En liten ändring räcker för att du ska kunna se vad som händer.",steps),
    section(4,"Närhet, förtroende och utrymme i ett samtal fyller olika behov. Tänk på en person du känner väl när du läser.",social),
    section(5,"Vad gör det lätt att ta ansvar för en uppgift? Jämför hur du arbetar på egen hand med vad som händer när fler ska bidra.",work),
    section(6,"Lägg märke till när under en intensiv dag du behöver en paus. Att hantera stunden och att orka i längden är två olika frågor.",stress),
    section(7,"Gör ett litet försök som går att upprepa. Välj en vanlig vecka, så att det blir lättare att se vilken skillnad din ändring gör.",practice),
    section(8,contrast[0].open?"Här finns inget tydligt mönster utöver det du redan läst. Använd frågan för att undersöka samspelet i en egen situation.":"Två sidor som framträder i olika delar av testet kan märkas i samma situation. Läs exemplen som förslag och jämför med en egen erfarenhet.",contrast),
  ];
  return {reportVersion,questionVersion:p.questionVersion,scoringVersion:p.scoringVersion,overview:free,
    sections,summary,traits:main.map(bar),portrait:paragraphs};
}

// Questions about using a skill and evaluating a change have different purposes.
const followUp:Record<Axis,[string,string]>={
 E1:["När fick du en ny bekantskap att känna sig välkommen?","Vad berättade den andra när den fick välja ämne?"],
 E2:["Vilket samtal fick ta mer plats tack vare ditt sätt att umgås?","Vem fick du mer tid för den här gången?"],
 E3:["När hjälpte ditt sätt att delta gruppen att fatta ett bättre beslut?","Vilket förslag kom upp som ni annars kunde ha missat?"],
 E4:["Vilken uppgift får mest av din energi under en vanlig dag?","Vad hann du avsluta i lugn och ro?"],
 E5:["Vad hjälpte dig att avgöra om en chans var värd att ta?","När i försöket ville du fortsätta eller vända om?"],
 E6:["Hur visste den andra att du uppskattade insatsen?","Vad fick du höra när du gav respons?"],
 O1:["När gjorde en bild något begripligt för någon annan?","Vilken av dina idéer blev lättast att pröva?"],
 O2:["Vilken detalj hjälpte er att förstå varandras smak?","Vad såg du när du tittade en andra gång?"],
 O3:["Vad hände när du satte ord på det som pågick mellan er?","Hur väl stämde din första tolkning efter samtalet?"],
 O4:["Vilken vana har du bidragit till att förbättra?","Vad skulle du vilja behålla efter försöket?"],
 O5:["När fick någon nytta av ditt sätt att förklara ett problem?","Vilket beslut blev lättare att fatta?"],
 C1:["Vilken del av ett svårt arbete har du lärt dig att klara på egen hand?","Vad behövde du mest hjälp med i praktiken?"],
 C2:["Hur kan någon annan se var du slutade?","Hur lång tid tog det att komma igång igen?"],
 C3:["Vilket besked fick någon av dig i tid för att kunna planera?","Vad valde ni att skjuta upp tillsammans?"],
 C4:["Vem märker mest av den tid du lägger ned?","Vilken del hade mottagaren mest nytta av?"],
 C5:["Vad var det som fick en plan att hålla förra gången?","Vad fanns redan på plats när du kom igång?"],
 C6:["När blev ett beslut bättre av att du valde just den tidpunkten?","Hade du annan information när du valde?"],
 A1:["Vilket ansvar har ni kunnat dela på sistone?","Vad gjorde var och en efter att ni skiljdes åt?"],
 A2:["När lyckades ni komma överens trots skilda intressen?","Vilket villkor blev tydligare för er båda?"],
 A3:["Vilken hjälp gjorde mest nytta med minst insats?","Vad fanns det fortfarande tid för när du var klar?"],
 A4:["Vilken fråga lyckades ni lösa trots att ni tyckte olika?","Vad kunde ni enas om när båda fått tala färdigt?"],
 A5:["Vems arbete blev synligt tack vare något du sa?","Hur skulle en utomstående beskriva era olika roller nu?"],
 A6:["Vad fick du veta när du lät den andra styra samtalet?","Vilket stöd bad personen faktiskt om?"],
 N1:["Vad visade sig värt att förbereda?","Hur förändrades ditt beslut när du visste mer?"],
 N2:["När lyckades du säga vad du behövde utan att avbryta samtalet?","Vad förstod den andra att du ville ändra?"],
 N3:["Vem är det lättast att tala öppet med när en dag känns tung?","Vilka omständigheter blev tydligare för dig?"],
 N4:["Vad gjorde du senast för att ett möte skulle börja bra?","När i samtalet blev det lättare att delta?"],
 N5:["Vilket tidigare val är du särskilt nöjd med att du höll fast vid?","Vad gjorde det lättare att ta en paus?"],
 N6:["Vad har hjälpt dig att urskilja vad som är brådskande?","Vilket krav kunde du släppa för stunden?"]
};

const actions:Record<Exclude<Facet,"O6">,[string,string]> = {
  E1:["Följ upp ett första möte med en fråga om något personen berättade.","Låt den du möter bestämma hur personligt nästa samtalsämne blir."],
  E2:["Välj en person att prata med före nästa större träff.","Boka en stund på tu man hand med den du helst vill hinna lyssna på."],
  E3:["Säg din första idé innan gruppen hunnit välja riktning.","Låt två andra lägga fram förslag innan du berättar vad du föredrar."],
  E4:["Lägg tio minuter mellan aktiviteter och jämför med en dag utan luckor.","Lämna en lucka efter dagens mest intensiva aktivitet."],
  E5:["Pröva en ny väg hem på en dag när du har gott om tid.","Bestäm i förväg vilken konsekvens som skulle få dig att avstå."],
  E6:["Nämn en liten sak du uppskattade innan du lämnar ett möte.","Fråga vilken invändning som fortfarande finns kvar efter ett positivt besked."],
  O1:["Rita två tänkbara slut på en uppgift innan du väljer väg.","Välj en idé som kan provas på en kvart. Skriv ned de andra till senare."],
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
  N5:["Lägg märke till hur du avslutar något du tycker om. Prova samma sätt i en situation där det är svårare att sluta.","Bestäm en naturlig stoppunkt innan du börjar med något som brukar dra ut på tiden."],
  N6:["Lägg in en avstämning av arbetsmängden även en dag då allt känns lugnt.","När kraven hopar sig, be om hjälp att välja vad som kan vänta till i morgon."],
};
