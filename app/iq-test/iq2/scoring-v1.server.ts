import "server-only";
import { bank } from "./bank.server";
import { AREAS, LABELS, type Answer, type Report, type Teaser } from "./types";
import { percentile } from "./statistics";
const VERSION = {questions:"iq2-questions-1",score:"iq2-raw-1",report:"iq2-report-1",exposure:"iq2-exposure-1"} as const;
const calibration = {model:null};
export type Calibration = { id:string; questionVersion:string; approvedBy:string; approvedAt:string; evidence:string; rawToIq:readonly number[] };
/** No empirical linking/norm sample exists for these 40 NEW items. Adding a model requires reviewed evidence and a new release. */
export const APPROVED_CALIBRATION:Calibration|null = calibration.model as Calibration|null;
export function validateCalibration(model:Calibration) {
 if(model.questionVersion!==VERSION.questions||!model.approvedBy||!model.approvedAt||!model.evidence||model.rawToIq.length!==41||model.rawToIq.some((v,i)=>!Number.isInteger(v)||v<70||v>145||(i>0&&v<model.rawToIq[i-1])))throw Error("Unapproved calibration");
}
export function hasApprovedCalibration(){if(!APPROVED_CALIBRATION)return false;try{validateCalibration(APPROVED_CALIBRATION);return true;}catch{return false;}}
export function isCorrect(index:number,answer:Answer|undefined) {
 const q=bank[index];if(!answer||answer.interrupted||answer.value===null)return false;
 if(typeof q.correct==="number")return q.correct===answer.value;
 if(!Array.isArray(answer.value))return false;
 const actual=q.memory?.mode==="positions"?[...answer.value].sort((a,b)=>a-b):answer.value;
 const expected=q.memory?.mode==="positions"?[...q.correct].sort((a,b)=>a-b):q.correct;
 return JSON.stringify(actual)===JSON.stringify(expected);
}
export function score(answers:Answer[],model:Calibration|null=APPROVED_CALIBRATION):Report {
 if(model)validateCalibration(model);
 const axes=AREAS.map(area=>{const indexes=bank.flatMap((q,i)=>q.area===area?[i]:[]);return {area,correct:indexes.filter(i=>isCorrect(i,answers[i])).length,answered:indexes.filter(i=>answers[i]?.value!==null&&answers[i]?.value!==undefined&&!answers[i]?.interrupted).length,interrupted:indexes.filter(i=>answers[i]?.interrupted).length,total:8};});
 const reasoning=axes.filter(a=>a.area!=="memory"),raw=reasoning.reduce((n,a)=>n+a.correct,0),answered=axes.reduce((n,a)=>n+a.answered,0),interrupted=axes.reduce((n,a)=>n+a.interrupted,0);
 const limited=reasoning.some(a=>a.answered<4)||reasoning.reduce((n,a)=>n+a.answered,0)<32;
 const comparable=axes.filter(a=>a.answered===8&&!a.interrupted),high=Math.max(...comparable.map(a=>a.correct)),low=Math.min(...comparable.map(a=>a.correct)),even=high-low<2;
 const strongest=even?[]:comparable.filter(a=>a.correct===high).map(a=>a.area),weakest=even?[]:comparable.filter(a=>a.correct===low).map(a=>a.area);
 const iq=!limited&&model?model.rawToIq[raw]:null;
 const summary=limited?"Många uppgifter saknar svar. Profilen beskriver de uppgifter du genomförde, men ger inte underlag för ett sammanlagt IQ-estimat.":even?"Resultaten i de fullständigt genomförda områdena ligger nära varandra. Underlaget ger inte skäl att utse en tydlig relativ styrka eller svaghet.":`${strongest.map(a=>LABELS[a]).join(" och ")} gav flest rätt bland dina fullständigt genomförda områden. ${weakest.map(a=>LABELS[a]).join(" och ")} gav färre rätt. Skillnaden gäller just testets uppgifter och fastställer inte din allmänna förmåga.`;
 return {version:VERSION,iq,percentile:iq===null?null:percentile(iq),model:model?.id??null,raw,answered,interrupted,axes,limited,even,strongest,weakest,summary,
 difficulty:[1,2,3,4,5].map(level=>({level,correct:bank.filter((q,i)=>q.difficulty===level&&q.area!=="memory"&&isCorrect(i,answers[i])).length,total:bank.filter(q=>q.difficulty===level&&q.area!=="memory").length})),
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
 const result=score(answers);const iq=[118,100,112][index%3];return {...result,iq,percentile:percentile(iq),model:"Fiktiv illustration – ingen normmodell",example:["Analytisk profil","Jämn profil","Varierad profil"][index%3]};
}
