import { questions } from "./bank";
import { buildReport } from "./report";
import type { Domain } from "./score";

const profiles:Record<string,Record<Domain,number[]>>={
  variation:{E:[16,8,17,15,11,17],O:[17,14,15,19,16,12],A:[8,14,17,15,9,15],C:[16,18,16,14,13,16],N:[15,7,9,11,10,8]},
  samspel:{E:[18,19,16,16,10,18],O:[12,14,17,10,12,12],A:[17,16,18,18,17,19],C:[12,11,17,16,8,9],N:[9,17,11,16,10,17]},
  fokus:{E:[10,6,8,7,8,12],O:[16,16,11,7,19,12],A:[12,14,8,12,17,10],C:[17,18,17,19,18,19],N:[9,10,11,8,7,7]},
  tempo:{E:[15,18,19,19,20,16],O:[16,7,8,18,8,12],A:[16,12,11,8,7,13],C:[17,7,10,9,15,5],N:[8,15,8,6,18,8]},
};
export const samples={variation:"Variation",kontrast:"Kontrast",samspel:"Samspel",fokus:"Fokus",tempo:"Tempo",neutral:"Mittpunkt"};
export function example(kind="variation"){
  const profile=Object.hasOwn(profiles,kind)?profiles[kind]:profiles.variation;
  const report=buildReport(questions.map((q,i)=>{
    const pole=profile[q.facet[0] as Domain][Number(q.facet[1])-1];
    const target=kind==="neutral"?12:kind==="kontrast"?24-pole:pole;
    const value=Math.floor(target/4)+(Math.floor(i/30)<target%4?1:0);
    return q.reverse?6-value:value;
  }));
  return {...report, sample:true};
}
