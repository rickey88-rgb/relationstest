import { facetNames } from "./bank";
import { domainCodes, domains, facetCodes, type Domain, type Profile } from "./score";
import type { Facet } from "./bank";

const descriptions: Record<Domain,[string,string,string]> = {
  E: ["Du beskriver en mer tillbakadragen social stil.", "Dina svar om social energi ligger sammantaget nära skalans mitt.", "Du beskriver en aktiv och utåtriktad sida."],
  O: ["Du lutar sammantaget åt det konkreta och välbekanta.", "Dina svar om nya intryck och idéer ger ingen entydig riktning.", "Nya intryck och idéer tycks få stort utrymme hos dig."],
  C: ["Du beskriver ett friare förhållande till struktur och planering.", "Dina svar om planering och genomförande ligger nära mitten.", "Ordning, åtaganden och genomförande får sammantaget stor vikt i dina svar."],
  A: ["Du ger mindre stöd åt påståenden om tillit och anpassning till andra.", "Dina svar om hänsyn och samspel ligger sammantaget i mitten av skalan.", "Du känner ofta igen dig i att visa hänsyn och söka samförstånd."],
  N: ["Du beskriver färre starka reaktioner på oro och press.", "Sammantaget ligger dina svar om känslomässiga reaktioner nära mitten.", "Du beskriver att motgångar och osäkerhet ofta väcker starka känslor."],
};
export const explanation = "Skalan går från 0 till 100. Mittpunkten är 50. Siffran visar var dina svar hamnar mellan skalans ändpunkter. Den säger inget om hur många andra som svarar likadant.";
export const rank = (x: {scale:number}, y:{scale:number}) => Math.abs(y.scale-50)-Math.abs(x.scale-50);
export function overview(p: Profile) {
  const bars = domainCodes.map(code => {
    const {scale,raw} = p.dimensions[code];
    const band = scale >= 62.5 ? 2 : scale <= 37.5 ? 0 : 1;
    return { code, name: domains[code], raw, scale, text: descriptions[code][band] };
  });
  const marked = [...bars].sort(rank).filter(s=>Math.abs(s.scale-50)>=12.5);
  const summary = marked.length ? marked.slice(0,2).map(d=>d.text).join(" ") :
    "Alla fem dimensioner ligger i skalans mittområde. Enskilda sidor kan ändå skilja sig åt. Leta efter konkreta situationer där du känner igen dig.";
  // Separate, short public readings. The paid interpretation catalogue stays on the server.
  const examples:[Facet,Facet,string,string,string,string,string][]=[
    ["E3","C6","Från initiativ till beslut",
      "Du tar gärna kommandot och tycks vilja tänka igenom beslut. Prova att öppna nästa möte med en fråga och bestämma senare.",
      "Du tar gärna kommandot och kan fatta snabba beslut. Vem behöver du höra innan du väljer väg?",
      "Du ger gärna andra första ordet och tänker efter innan du svarar. Be om frågan i förväg inför nästa möte.",
      "Du kan låta andra inleda ett samtal och ändå vara snabb att välja när alternativen ligger på bordet."],
    ["O4","C2","Nytt eller välbekant?",
      "Du verkar uppskatta både omväxling och ordning. Vad händer om du provar en ny metod men behåller din vanliga arbetsplats?",
      "Du verkar uppskatta omväxling även när allt inte är på plats. Prova att skriva upp vad du ändrar så att du kan jämföra efteråt.",
      "Du verkar uppskatta både rutiner och ordning. Vilken liten del skulle du kunna ändra utan att förlora överblicken?",
      "Du verkar uppskatta rutiner även om saker får ligga framme. En bekant arbetsgång kan vara viktigare för dig än ett tomt skrivbord."],
    ["A3","A1","Hur snabbt säger du ja?",
      "Du beskriver både hjälpsamhet och tillit. Prova att fråga hur mycket tid som behövs innan du erbjuder dig att hjälpa.",
      "Du ställer gärna upp men vill kanske först se vad den andra gör. Ett litet gemensamt åtagande kan vara en bra början.",
      "Du verkar kunna lita på någon utan att vilja ge så mycket av din egen tid. När räcker det att visa att du tror på deras idé?",
      "Du tycks vilja veta vad som väntar innan du avsätter tid eller ger någon ditt förtroende. Vilken fråga vill du ställa först?"],
    ["N1","N6","När märks pressen?",
      "Du beskriver både oro inför en uppgift och stress när kraven stiger. Prova att bestämma en enda sak som ska bli klar först.",
      "Väntan på besked kan kännas tyngre än stunden när du behöver agera. Vad skulle göra väntan lättare?",
      "Du tycks sällan oroa dig i förväg men kan känna dig överväldigad när mycket händer samtidigt. Skriv upp vad som kan vänta.",
      "Du beskriver lugn både inför och under press. Vilka andra tecken än oro talar om för dig att det är dags för en paus?"],
  ];
  const insight=examples.map(([a,b,title,hh,hl,lh,ll])=>{
    const x=p.facets[a].raw-12,y=p.facets[b].raw-12;
    return {title,weight:Math.min(Math.abs(x),Math.abs(y)),text:x>0?(y>0?hh:hl):(y>0?lh:ll)};
  }).sort((a,b)=>b.weight-a.weight)[0];
  if(insight.weight<3){
    const focus=marked[0]?.code;
    const tips: Record<Domain,string>={
      E:"Tänk på en kväll med många samtal. Vid vilken tidpunkt ville du helst fortsätta och när ville du gå hem?",
      O:"Tänk på den senaste förändringen i din vardag. Vilken del valde du själv och vad ville du behålla?",
      C:"Jämför två uppgifter du nyligen avslutat. Vilken nytta hade du av att i förväg bestämma vad som var klart?",
      A:"Tänk på ett tillfälle då du och en nära vän ville olika saker. Hur fick ni reda på vad som var viktigast för var och en?",
      N:"Se tillbaka på en dag med flera krav. Märkte du mest av väntan inför dagen eller själva situationen?",
    };
    if(focus)return {bars,summary,insight:{title:domains[focus]+" i vardagen",text:tips[focus]}};
    const varied=facetCodes.filter(c=>c!=="O6").sort((a,b)=>rank(p.facets[a],p.facets[b]))[0];
    const value=p.facets[varied].scale;
    return {bars,summary,insight:Math.abs(value-50)>=18.75 ?
      {title:facetNames[varied],text:"Trots att de fem breda måtten ligger nära mitten hamnar den här delen på "+Math.round(value)+" av 100. Tänk på en situation där just den sidan av dig blir synlig."} :
      {title:"Vad gör situationen för skillnad?",text:"Dina svar ger ingen tydlig ytterlighet. Jämför hur du tar ordet bland vänner med hur du gör i en ny grupp. Vad skulle göra det lättare att prata i båda fallen?"}};
  }
  return {bars,summary,insight:{title:insight.title,text:insight.text}};
}
export type Overview = ReturnType<typeof overview>;

