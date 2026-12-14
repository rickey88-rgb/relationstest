import { facetNames, type Facet } from "./bank";
import { domainCodes, domains, facetCodes, type Domain, type Profile } from "./score";
import { direction, interpret, type Topic } from "./pairs";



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
  const topics: Topic[] = ["pace","change","support","contact","drive","joint","pressure","recovery","lead","structure","disagreement"];
  const insight = topics.map(t=>interpret(p,t)).sort((a,b)=>b.weight-a.weight)[0];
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

