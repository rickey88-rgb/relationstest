import type { Facet } from "./bank";
import { domainCodes, domains, facetCodes, type Domain, type Profile } from "./score";

const descriptions: Record<Domain,[string,string,string]> = {
  E: ["Du föredrar ofta ett lugnare tempo och mindre sällskap.", "Dina svar om social energi ligger nära skalans mitt.", "Du söker gärna sällskap och trivs när det händer mycket."],
  O: ["Du tar gärna avstamp i sådant du känner igen.", "Din öppenhet för nya intryck ligger nära skalans mitt.", "Nya intryck och idéer får stort utrymme hos dig."],
  C: ["Du lämnar gärna utrymme för att ändra planen längs vägen.", "Dina svar om planering och genomförande ligger nära mitten.", "Du lägger stor vikt vid att planera och följa upp det du åtar dig."],
  A: ["Du ger dina egna önskemål utrymme när andra vill något annat.", "Dina svar om hänsyn och samspel ligger nära mitten.", "Du tar gärna hänsyn till andra och söker en lösning ni kan enas om."],
  N: ["Oro och press tar förhållandevis liten plats i dina svar.", "Dina svar om känslomässiga reaktioner ligger nära mitten.", "Du beskriver starka känslor när kraven ökar eller något är ovisst."],
};
export const explanation = "Varje skala går från 0 till 100 med 50 som mittpunkt. Poängen visar hur du beskriver dig själv. De säger inget om hur många andra som svarar likadant. Små skillnader är osäkra.";
export const rank = (x: {scale:number}, y:{scale:number}) => Math.abs(y.scale-50)-Math.abs(x.scale-50);

// A short, separate public reading. Never ship the paid interpretation catalogue to the test.
type Axis = Exclude<Facet,"O6">;
type Reading = [string,string];
type Pair = [Axis,Axis,Reading,Reading,Reading,Reading];
const examples: Pair[] = [
  ["E3","C6",
    ["Först med en idé. Sist med ett beslut?", "Du tar gärna ledningen och vill tänka igenom dina val. På ett möte kan andra höra ett beslut där du själv bara provar en tanke. Vad händer om du säger det redan när du lägger fram idén?"],
    ["Du sätter fart. Hinner alla med?", "Du tar gärna initiativ och fattar snabba beslut. Nästa gång du ser en lösning direkt, ge någon annan första ordet. Vilket alternativ kommer då upp på bordet?"],
    ["Du lyssnar först. Och väljer med omsorg.", "Du låter gärna andra öppna samtalet och tar tid på dig inför beslut. Om du får frågan dagen före mötet kan du kanske dela din tanke medan diskussionen fortfarande pågår."],
    ["Du avvaktar. Sedan går det fort.", "Du låter gärna någon annan ta första ordet. När alternativen väl ligger på bordet kan du vara snabb att välja. Hur märker andra att du redan har bestämt dig?"]],
  ["O4","C2",
    ["Du vill ha omväxling. Och ordning.", "Du provar gärna något nytt när du har överblick. Inför en förändring kan det därför hjälpa att bestämma vad som ska ligga fast. Vad skulle ge dig frihet att experimentera?"],
    ["Du provar gärna. Planen kan vänta.", "Du söker omväxling och behöver sällan ha allt på plats för att börja. Skriv ned vad du ändrar nästa gång du testar något nytt. Då blir det lättare att se vad som fungerade."],
    ["Du hittar ro i det välbekanta.", "Du uppskattar både rutiner och ordning. När vardagen ändras, välj en vana som får följa med. Vad skulle göra den första dagen på en ny plats lättare?"],
    ["Fast rutin. Fria ytor.", "Du håller gärna fast vid ett bekant sätt att göra saker, även när sakerna omkring dig ligger framme. Kanske sitter ordningen i vilken uppgift du börjar med varje morgon."]],
  ["E1","E2",
    ["Du söker sällskap. Och får lätt kontakt.", "Du trivs när många samlas och har lätt att närma dig nya personer. Tänk på senaste festen. Vem hade du velat prata lite längre med på tu man hand?"],
    ["Nära kontakt. Gärna i mindre sällskap.", "Du har lätt att få kontakt men föredrar mindre grupper. Ett nej till en stor middag kan lika gärna vara ett ja till en lång promenad med en enda vän. Vem skulle du vilja bjuda med?"],
    ["Gärna bland många. Nära i din egen takt.", "Du trivs i större sällskap och ger nya bekantskaper tid. Tänk på någon du lärt känna i en grupp. När blev det naturligt att prata om något personligt?"],
    ["Litet sällskap. Gott om tid.", "Du väljer gärna ett mindre sammanhang och tar tid på dig att lära känna någon. Att ses igen på en bekant plats kan göra det lättare att fortsätta där ni slutade."]],
  ["A3","A1",
    ["Hur snabbt säger du ja?", "Du ställer gärna upp och har lätt att lita på andra. Nästa gång någon ber om hjälp, fråga hur mycket tid det gäller innan du svarar. Blir ditt ja detsamma?"],
    ["Du hjälper gärna. Tillit får ta tid.", "Du kan erbjuda din hjälp långt innan du är redo att själv luta dig mot någon. Tänk på en person du brukar hjälpa. Vad skulle du vilja kunna be om tillbaka?"],
    ["Du ger förtroende. Och värnar din tid.", "Du kan tro på någons idé utan att vilja ta över arbetet. Vad händer om du nästa gång säger vilken del du tror att personen klarar själv?"],
    ["Du vill veta vad ett ja innebär.", "Du är selektiv med både din tid och ditt förtroende. Inför ett nytt samarbete kan det vara värdefullt att fråga vem som gör vad redan i första samtalet."]],
  ["N1","N6",
    ["När börjar pressen kännas?", "Du känner igen både oron inför en krävande uppgift och känslan av att ha för mycket på en gång. Prova att välja en enda sak som ska bli klar först. Vad kan vänta tills dess?"],
    ["Väntan kan väga tyngst.", "Du beskriver mer oro i förväg än när du väl står mitt i en krävande situation. Nästa gång du väntar på besked, lägg märke till hur känslan ändras så snart du kan göra något konkret."],
    ["Lugn inför start. Press när allt händer.", "Du oroar dig sällan i förväg men känner av flera samtidiga krav. Vad skulle hända om du lämnade en lucka i kalendern redan när dagen ser hanterlig ut?"],
    ["Var går gränsen för ditt lugn?", "Du beskriver lite oro både före och under press. Tänk på en intensiv dag då du ändå blev trött. Vilket var ditt första tecken på att du behövde en paus?"]],
  ["C4","C5",
    ["Du siktar högt. Och håller i.", "Du lägger gärna extra tid på att nå ett mål och fullföljer det du planerar. Prova att bestämma i förväg när nästa uppgift är tillräckligt bra. Vad väljer du att göra med tiden som blir över?"],
    ["Höga mål. En trög start?", "Du vill gärna åstadkomma mycket men beskriver att det tar emot att komma igång. Vilken liten del av nästa stora uppgift skulle du kunna göra på tio minuter?"],
    ["Du avgränsar. Och fullföljer.", "Du väljer gärna en rimlig ambitionsnivå och håller fast vid planen. Tänk på något du nyligen fick klart. Vad valde du bort som faktiskt gjorde det möjligt?"],
    ["Vad får dig att börja?", "Du vill gärna begränsa hur mycket en uppgift får ta av din tid och kan ha svårt att komma igång. Prova att bestämma både ett litet första steg och när du får sluta."]],
];

const prompts:Record<Domain,Reading> = {
  E:["När får du ny energi?", "Tänk på en kväll med många samtal. När ville du stanna längre och när började du längta hem?"],
  O:["Vad väcker din nyfikenhet?", "Tänk på den senaste förändringen i din vardag. Vilken del valde du själv och vad ville du helst behålla?"],
  C:["När är du nöjd?", "Tänk på en uppgift som gick lätt att avsluta. Hur visste du att den var klar? Pröva att sätta ord på den gränsen redan innan du börjar nästa gång."],
  A:["Vems vilja får plats?", "Tänk på senast du och en nära vän ville olika saker. Hur fick ni reda på vad som var viktigast för var och en?"],
  N:["När märks pressen?", "Tänk på en dag med flera krav. Märkte du mest av väntan inför dagen eller själva situationen?"],
};

// When only one facet is clear, pair it with a concrete question without inferring a second trait.
const singles:Record<Axis,[string,string,string]>={
  E1:["Du ger nya möten tid.","Du får lätt kontakt.","Tänk på en person du nyligen lärt känna. Vad gjorde att samtalet gick från småprat till något personligt?"],
  E2:["Gärna i mindre sällskap.","Du trivs när många samlas.","Tänk på en kväll du gärna skulle göra om. Hur många var ni när det var som bäst?"],
  E3:["Du låter gärna andra börja.","Du tar gärna ledningen.","Tänk på ett samtal där gruppen behövde fatta ett beslut. Vem satte riktningen, och hur påverkade det vad du själv sa?"],
  E4:["Du väljer gärna ett lugnare tempo.","Du trivs med fart i vardagen.","När under en vanlig dag har du ett tempo som passar dig? Vad händer med din energi när någon annan styr takten?"],
  E5:["Du vill gärna veta vad som väntar.","Du söker gärna spänning.","Tänk på senast du tackade ja till en utmaning. Vad visste du på förhand och vad var fortfarande öppet?"],
  E6:["Hur visar du glädje?","Du har nära till skratt.","Tänk på senast du fick en riktigt bra nyhet. Hur märkte någon i din närhet vad du kände?"],
  O1:["Du börjar gärna i det konkreta.","Du har lätt att föreställa dig nya möjligheter.","Tänk på en resa du längtar efter. Börjar du med vad som går att ordna eller med bilden av att redan vara där?"],
  O2:["Vad fångar din blick?","Du lägger märke till det vackra.","Tänk på ett rum där du gärna dröjer dig kvar. Vilken roll spelar färgerna, musiken eller det som hänger på väggarna?"],
  O3:["Vad känner du i stunden?","Du lägger märke till dina känslor.","Tänk på ett beslut du nyligen tog. När visste du hur du kände inför valet och när kunde du sätta ord på det?"],
  O4:["Du återvänder gärna till det välbekanta.","Du söker gärna omväxling.","Tänk på senast du fick en helt ledig dag. Vad ville du göra igen och vad ville du prova för första gången?"],
  O5:["Du vill gärna ha ett konkret exempel.","Du utforskar gärna idéer.","Tänk på något nytt du nyligen lärde dig. Var det själva tanken eller vad du kunde göra med den som fångade dig?"],
  C1:["När känner du dig redo?","Du litar på din förmåga.","Tänk på en ny uppgift du klarade av. När började du tro att det skulle gå och vad hade du hunnit göra då?"],
  C2:["Du låter gärna saker ligga framme.","Du trivs när saker har sin plats.","Tänk på ett tillfälle då du behövde koncentrera dig. Vad ville du ha inom räckhåll och vad ville du få undan?"],
  C3:["Du omprövar gärna ett åtagande.","Du håller hårt på det du lovat.","Tänk på senast du fick svårt att hålla ett löfte. När märkte du att planen behövde ändras och när berättade du det?"],
  C4:["Du avgränsar gärna din insats.","Du gör gärna det lilla extra.","Tänk på en uppgift du nyligen blev klar med. Vad gav den sista halvtimmen i förhållande till den första?"],
  C5:["Vad hjälper dig att börja?","Du följer gärna planen hela vägen.","Tänk på något du fick gjort trots att det tog emot. Vad gjorde det möjligt att ta första steget just då?"],
  C6:["Du går snabbt till beslut.","Du tänker gärna ett varv till.","Tänk på senast du hade två bra alternativ. När visste du vilket du föredrog och när bestämde du dig?"],
  A1:["Du låter tillit växa fram.","Du ger gärna förtroende tidigt.","Tänk på ett nytt samarbete. Vilken uppgift var du först beredd att lämna över, och vad hade hänt precis innan?"],
  A2:["Hur bevakar du dina intressen?","Du värnar rättvisa villkor.","Tänk på en förhandling där du kunde få ett bättre utfall än den andra personen. Vad avgjorde vilket förslag du lade fram?"],
  A3:["Du värnar din egen tid.","Du ställer gärna upp.","Tänk på en gång då någon bad dig om hjälp. Hur mycket visste du om vad det skulle kräva innan du svarade?"],
  A4:["Du är beredd att ta en diskussion.","Du söker gärna samförstånd.","Tänk på en gång då du och en vän tyckte olika. Vad ville du att din vän skulle förstå och hur mycket av det sa du högt?"],
  A5:["Du lyfter gärna din insats.","Du tonar gärna ned din insats.","Tänk på senast du fick beröm för något ni gjorde tillsammans. Vad berättade du om din egen del?"],
  A6:["Vad hjälper dig att lyssna?","Du berörs av hur andra har det.","När en vän senast berättade något svårt, vad lade du först märke till? Vad fick dig att förstå vilket stöd din vän ville ha?"],
  N1:["Du oroar dig sällan i förväg.","Ovisshet kan väcka oro.","Tänk på senast du väntade på ett viktigt besked. Hur såg din dag ut före beskedet jämfört med efter?"],
  N2:["Det krävs en del för att reta upp dig.","Du märker snabbt när något stör dig.","Tänk tillbaka på en gång då du blev irriterad. Vad märkte du först och när förstod den andra personen hur du kände?"],
  N3:["Du beskriver få tunga stunder.","Ibland känns vardagen tung.","Tänk på en dag som började tungt och blev lite lättare. Vad hände under dagen som gjorde skillnad för dig?"],
  N4:["Du känner dig ofta bekväm när andra ser på.","Att stå i centrum kan ta kraft.","Jämför att berätta en historia för vänner med att göra det inför en ny grupp. Vad hjälper dig att känna dig bekväm?"],
  N5:["Du har ofta lätt att hålla igen.","När är det svårt att sluta?","Tänk på något du verkligen tycker om. Vad brukar avgöra när du känner dig nöjd och kan gå vidare?"],
  N6:["Du behåller ofta lugnet under press.","Du känner av pressen tidigt.","Tänk på senast flera personer behövde dig samtidigt. Vad gjorde du först, och vad hade kunnat vänta?"],
};

function firstInsight(p:Profile, focus?:Domain):Reading {
  const offset=(c:Axis)=>p.facets[c].raw-12;
  const best=examples.map(([a,b,hh,hl,lh,ll])=>{
    const x=offset(a),y=offset(b);
    return {weight:Math.min(Math.abs(x),Math.abs(y)),reading:x>0?(y>0?hh:hl):(y>0?lh:ll)};
  }).sort((a,b)=>b.weight-a.weight)[0];
  if(best.weight>=3)return best.reading;
  const axis=facetCodes.filter((c):c is Axis=>c!=="O6").sort((a,b)=>rank(p.facets[a],p.facets[b]))[0];
  if(Math.abs(offset(axis))>=3){
    const [low,high,question]=singles[axis];
    return [offset(axis)>0?high:low,question];
  }
  return focus?prompts[focus]:["Samma person. Olika sammanhang?", "Tänk på hur du tar ordet bland vänner och hur du gör i en ny grupp. Vad blir lättare när du känner alla i rummet?"];
}

export function overview(p:Profile) {
  const bars = domainCodes.map(code => {
    const {scale,raw} = p.dimensions[code];
    const band = scale >= 62.5 ? 2 : scale <= 37.5 ? 0 : 1;
    return { code, name: domains[code], raw, scale, text: descriptions[code][band] };
  });
  const marked = [...bars].sort(rank).filter(s=>Math.abs(s.scale-50)>=12.5);
  const summary = marked.length ? marked.slice(0,2).map(d=>d.text).join(" ") :
    "Alla fem dimensioner ligger nära skalans mitt. För dig kan en konkret situation säga mer än en liten skillnad i poäng.";
  const [title,text]=firstInsight(p,marked[0]?.code);
  return {bars,summary,insight:{title,text}};
}
export type Overview = ReturnType<typeof overview>;

const contexts:Record<Domain,string>={
  E:"hur du tar plats i ett samtal och var du hämtar energi",
  O:"hur du tar dig an en ny idé eller en förändring i vardagen",
  C:"hur du kommer igång, fattar beslut och slutför det du har påbörjat",
  A:"hur du balanserar dina egna behov med andras",
  N:"hur du reagerar inför en utmaning och när kraven väl ökar",
};

// Only highlight two clearly opposed facets. Never single out the values facet in sales copy.
export function previewFor(p:Profile) {
  const contrasts=domainCodes.map(code=>{
    const values=facetCodes.filter(c=>c[0]===code && c!=="O6").map(c=>p.facets[c].raw);
    const low=Math.min(...values), high=Math.max(...values);
    return {code,low,high,spread:high-low};
  }).filter(c=>c.low<=9 && c.high>=15).sort((a,b)=>b.spread-a.spread);
  if(contrasts.length){
    const {code,spread}=contrasts[0];
    const value=Math.round(p.dimensions[code].scale);
    return {
      title:"Vad ryms i dina", accent:value+" poäng?",
      text:"I "+domains[code].toLowerCase()+" ligger två av dina delområden "+Math.round(spread*100/16)+" poäng isär. Se vilka de är och utforska "+contexts[code]+".",
    };
  }
  const main=[...domainCodes].sort((a,b)=>rank(p.dimensions[a],p.dimensions[b]))[0];
  if(Math.abs(p.dimensions[main].scale-50)>=12.5)return {
    title:"Hur märks det",accent:"i din vardag?",
    text:"Din poäng i "+domains[main].toLowerCase()+" bygger på sex olika delområden. Se dem var för sig och utforska "+contexts[main]+".",
  };
  return {
    title:"Vad finns",accent:"bakom siffrorna?",
    text:"Varje poäng rymmer sex olika delområden. Se dem sida vid sida och använd rapportens frågor för att jämföra hur du fungerar med en nära vän, på jobbet och under press.",
  };
}
