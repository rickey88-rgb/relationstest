import "server-only";
import { bank } from "./bank.server";
import { AREAS, LABELS, VERSION, type Answer, type Report, type Teaser } from "./types";
import { percentile } from "./statistics";
import {MODEL, sufficient, theoreticalEstimate, validateParameters} from "./theory.server";
export const hasApprovedCalibration=()=>{try{validateParameters(MODEL.items);return MODEL.approved&&MODEL.questionVersion===VERSION.questions&&MODEL.items.every((p,i)=>p.id===bank[i].id&&p.area===bank[i].area);}catch{return false;}};
export function isCorrect(index:number,answer:Answer|undefined) {
 const q=bank[index];if(!answer||answer.interrupted||answer.value===null)return false;
 if(typeof q.correct==="number")return q.correct===answer.value;
 if(!Array.isArray(answer.value))return false;
 const actual=q.memory?.mode==="positions"?[...answer.value].sort((a,b)=>a-b):answer.value;
 const expected=q.memory?.mode==="positions"?[...q.correct].sort((a,b)=>a-b):q.correct;
 return JSON.stringify(actual)===JSON.stringify(expected);
}
export function score(answers:Answer[]):Report {
 const axes=AREAS.map(area=>{const indexes=bank.flatMap((q,i)=>q.area===area?[i]:[]);return {area,correct:indexes.filter(i=>isCorrect(i,answers[i])).length,answered:indexes.filter(i=>answers[i]?.value!==null&&answers[i]?.value!==undefined&&!answers[i]?.interrupted).length,interrupted:indexes.filter(i=>answers[i]?.interrupted).length,total:8};});
 const reasoning=axes.filter(a=>a.area!=="memory"),reasoningRaw=reasoning.reduce((n,a)=>n+a.correct,0),raw=axes.reduce((n,a)=>n+a.correct,0),answered=axes.reduce((n,a)=>n+a.answered,0),interrupted=axes.reduce((n,a)=>n+a.interrupted,0);
 const limited=!sufficient(axes);
 const comparable=axes.filter(a=>a.answered===8&&!a.interrupted),high=Math.max(...comparable.map(a=>a.correct)),low=Math.min(...comparable.map(a=>a.correct)),even=high-low<2;
 const strongest=even?[]:comparable.filter(a=>a.correct===high).map(a=>a.area),weakest=even?[]:comparable.filter(a=>a.correct===low).map(a=>a.area);
 const estimate=theoreticalEstimate(bank.map((_,i)=>Number(isCorrect(i,answers[i]))));
 const iq=limited?null:estimate.iq;
 const summary=limited?"Underlaget är ofullständigt eller tekniskt stört. Delresultaten visas, men ett sammanvägt IQ-estimat kan inte lämnas.":even?"Resultaten i de fullständigt genomförda områdena ligger nära varandra. Underlaget ger inte skäl att utse en tydlig relativ styrka eller svaghet.":`${strongest.map(a=>LABELS[a]).join(" och ")} gav flest rätt bland dina fullständigt genomförda områden. ${weakest.map(a=>LABELS[a]).join(" och ")} gav färre rätt. Skillnaden gäller just testets uppgifter och fastställer inte din allmänna förmåga.`;
 return {version:VERSION,iq,percentile:iq===null?null:percentile(iq),model:MODEL.id,total:axes.reduce((n,a)=>n+a.correct,0),adjusted:estimate.adjusted,theoretical:true,range:estimate.range,raw,reasoningRaw,answered,interrupted,axes,limited,even,strongest,weakest,summary,
 difficulty:[1,2,3,4,5].map(level=>({level,correct:bank.filter((q,i)=>q.difficulty===level&&isCorrect(i,answers[i])).length,total:bank.filter(q=>q.difficulty===level).length})),
 memory:["visual","digits","reverse","positions"].map(type=>({type,correct:bank.filter((q,i)=>q.memory?.mode===type&&isCorrect(i,answers[i])).length,total:bank.filter(q=>q.memory?.mode===type).length,interrupted:bank.filter((q,i)=>q.memory?.mode===type&&answers[i]?.interrupted).length}))};
}
export function teaser(report:Report):Teaser {
 return {answered:report.answered,areas:report.axes.filter(a=>a.answered>0).length,eligible:!report.limited,observation:report.interrupted?"Ett minnesmoment stördes under visningen. I analysen skiljs tekniskt avbrutna moment från vanliga felsvar.":report.limited?"Du hann inte besvara alla delar tillräckligt fullständigt. Rapporten skiljer obesvarade uppgifter från felsvar och visar vad underlaget räcker till.":report.even?"Dina resultat har ett jämnt mönster över de genomförda områdena. Rapporten visar hur detta ser ut i de olika uppgiftstyperna.":"Din prestation varierar mellan uppgiftsområdena. Rapporten visar vilka typer av resonemang som fungerade bäst i just ditt test."};
}
export function exampleReport(index=0):Report {
 const targets=[[6,7,5,6,5,7],[4,4,4,4,4,4],[7,4,7,3,6,5]][index%3];
 const answers=bank.map((q,i)=>({value:i%8<targets[Math.floor(i/8)]?q.correct:null,ms:20000}));
 // Fictitious completed responses; deliberately wrong alternatives for the remainder.
 answers.forEach((a,i)=>{if(a.value===null)a.value=typeof bank[i].correct==="number"?((bank[i].correct as number)+1)%bank[i].options.length:[];});
 const result=score(answers);return {...result,example:["Analytisk profil","Jämn profil","Varierad profil"][index%3]};
}
