import "server-only";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { db } from "../../_lib/testAccounts/store.server";
import { unseal } from "../../_lib/testAccounts/crypto.server";
import { archivedSessions } from "./archive.server";
import { localMode } from "./storage.server";
import type { Session } from "./session";
import { AREAS, VERSION } from "./types";
import { bank } from "./bank.server";
import { isCorrect, score } from "./scoring.server";
import { MODEL, theoreticalEstimate, validateParameters, type Parameter } from "./theory.server";
import { designVersion, knownDesign, CURRENT_ORDER, CURRENT_PRESENTATION } from "./order";

export function describe(values:number[]){
 const n=values.length;if(!n)return {n,mean:null,median:null,sd:null,skewness:null,excessKurtosis:null};
 const sorted=[...values].sort((a,b)=>a-b),mean=values.reduce((a,b)=>a+b,0)/n,m=(power:number)=>values.reduce((s,x)=>s+(x-mean)**power,0)/n,v=m(2);
 return {n,mean,median:(sorted[Math.floor((n-1)/2)]+sorted[Math.floor(n/2)])/2,sd:n>1?Math.sqrt(v*n/(n-1)):null,skewness:n>=20&&v>0?m(3)/v**1.5:null,excessKurtosis:n>=20&&v>0?m(4)/v**2-3:null};
}
export function correlation(a:number[],b:number[],minimum=50){
 if(a.length<minimum||a.length!==b.length)return null;const ma=a.reduce((s,x)=>s+x,0)/a.length,mb=b.reduce((s,x)=>s+x,0)/b.length;
 const va=a.reduce((s,x)=>s+(x-ma)**2,0),vb=b.reduce((s,x)=>s+(x-mb)**2,0);return va&&vb?a.reduce((s,x,i)=>s+(x-ma)*(b[i]-mb),0)/Math.sqrt(va*vb):null;
}
async function recentSessions():Promise<Session[]>{
 if(localMode()){
  const dir=path.join(process.cwd(),".next","iq2-local");let files:string[];try{files=await readdir(dir);}catch{return [];}
  return (await Promise.all(files.filter(f=>f.endsWith(".json")).slice(0,10000).map(async f=>{try{return JSON.parse(await readFile(path.join(dir,f),"utf8")).session as Session;}catch{return null;}}))).filter((x):x is Session=>!!x);
 }
 if(process.env.IQ2_STORAGE_ENABLED!=="true")throw Error("Storage unavailable");
 const rows=await db()`select id,ciphertext from public.iq2_sessions where expires_at>now() order by created_at desc limit 10000`;
 return rows.map(row=>unseal(row.ciphertext,"iq2-session-1:"+row.id) as Session);
}
export async function calibrationSessions(){const local=localMode(),recent=await recentSessions(),archive=await archivedSessions(local);return [...new Map([...archive,...recent].map(s=>[s.id,s])).values()].filter(s=>local||s.calibrationConsent===true).sort((a,b)=>b.startedAt-a.startedAt).slice(0,10000);}
export function calibrationSummary(sessions:Session[],candidate?:Parameter[],filter?:{questions?:string;model?:string;design?:string}){
 if(candidate)validateParameters(candidate);
 const finished=sessions.filter(s=>s?.finished===true),compatible=finished.filter(s=>s.versions?.questions===VERSION.questions&&typeof s.versions.score==="string"&&knownDesign(s.versions)&&Array.isArray(s.answers)&&s.answers.length<=48&&s.answers.every((a,i)=>a&&(!a.itemId||a.itemId===bank[i].id)&&Number.isFinite(a.ms)&&a.ms>=0&&(a.value===null||Number.isInteger(a.value)||Array.isArray(a.value)&&a.value.every(Number.isInteger))));
 const designs=[...new Set(compatible.map(s=>designVersion(s.versions)))].map(version=>({version,n:compatible.filter(s=>designVersion(s.versions)===version).length}));
 const currentDesign=designVersion({order:CURRENT_ORDER,presentation:CURRENT_PRESENTATION});
 const selectedDesign=filter?.design|| (designs.some(d=>d.version===currentDesign)?currentDesign:designs[0]?.version??currentDesign);
 const selected=compatible.filter(s=>designVersion(s.versions)===selectedDesign&&(!filter?.questions||s.versions.questions===filter.questions)&&(!filter?.model||s.versions.score===filter.model));
 const records=selected.map(s=>{const report=score(s.answers),values=bank.map((_,i)=>Number(isCorrect(i,s.answers[i])));return {s,report,values,total:values.reduce((a,b)=>a+b,0)};});
 const complete=records.filter(r=>r.report.answered===48&&!r.report.interrupted);
 const histogram=Array.from({length:49},(_,raw)=>({raw,count:records.filter(r=>r.total===raw).length}));
 const itemStats=bank.map((q,i)=>{
  const observed=records.filter(r=>r.s.answers[i]?.value!==null&&r.s.answers[i]?.value!==undefined&&!r.s.answers[i]?.interrupted),correct=observed.filter(r=>r.values[i]).length;
  const discr=complete.filter(r=>r.values[i]).length>=10&&complete.filter(r=>!r.values[i]).length>=10?correlation(complete.map(r=>r.values[i]),complete.map(r=>r.total-r.values[i])):null;
  return {id:q.id,area:q.area,n:observed.length,correct,proportion:observed.length?correct/observed.length:null,omitted:records.filter(r=>!r.s.answers[i]||r.s.answers[i].value===null&&!r.s.answers[i].interrupted).length,interrupted:records.filter(r=>r.s.answers[i]?.interrupted).length,
   distractors:q.options.map((_,j)=>({option:String.fromCharCode(65+j),correct:j===q.correct,count:observed.filter(r=>r.s.answers[i].value===j).length})),timeMs:describe(observed.map(r=>r.s.answers[i].ms)),itemRestCorrelation:discr,discriminationN:complete.length};
 });
 const areas=AREAS.map(area=>({area,...describe(records.map(r=>r.report.axes.find(a=>a.area===area)!.correct)),histogram:Array.from({length:9},(_,correct)=>({correct,count:records.filter(r=>r.report.axes.find(a=>a.area===area)!.correct===correct).length}))}));
 const correlations=AREAS.map(a=>AREAS.map(b=>correlation(complete.map(r=>r.report.axes.find(x=>x.area===a)!.correct),complete.map(r=>r.report.axes.find(x=>x.area===b)!.correct))));
 const eligible=records.filter(r=>!r.report.limited),deltas=candidate?eligible.map(r=>theoreticalEstimate(r.values,candidate).iq-r.report.iq!):[];
 return {model:MODEL,local:localMode(),retention:localMode()?"Lokala utvecklingsförsök, inklusive syntetiska tester. Inte ett användarurval.":"Enbart frivilligt kalibreringsunderlag, sparat i högst 180 dagar. Inte en normgrupp.",capped:sessions.length>=10000,
  total:sessions.length,finished:finished.length,incompatible:finished.length-compatible.length,selected:records.length,eligible:eligible.length,complete:complete.length,raw:describe(records.map(r=>r.total)),histogram,areas,items:itemStats,correlations,designs,selectedDesign,
  versions:[...new Set(compatible.map(s=>s.versions.score))].map(model=>({model,questions:VERSION.questions,n:compatible.filter(s=>s.versions.score===model).length})),
  floor:records.filter(r=>r.total===0).length,ceiling:records.filter(r=>r.total===48).length,lowerBoundary:eligible.filter(r=>r.report.range==="below").length,upperBoundary:eligible.filter(r=>r.report.range==="above").length,
  iq:describe(eligible.map(r=>r.report.iq!)),simulation:candidate?{n:deltas.length,delta:describe(deltas),changed: deltas.filter(x=>x!==0).length,current:describe(eligible.map(r=>r.report.iq!)),proposed:describe(eligible.map(r=>theoreticalEstimate(r.values,candidate).iq)),lower:eligible.filter(r=>theoreticalEstimate(r.values,candidate).range==="below").length,upper:eligible.filter(r=>theoreticalEstimate(r.values,candidate).range==="above").length}:null,
  groups:[...new Set(records.map(r=>`${r.s.versions.score}|${r.s.result?.model??"ej-fryst"}`))].map(key=>{const group=records.filter(r=>`${r.s.versions.score}|${r.s.result?.model??"ej-fryst"}`===key),iq=group.flatMap(r=>r.s.result?.iq!=null?[r.s.result.iq]:[]);return {key,questions:VERSION.questions,n:group.length,raw:describe(group.map(r=>r.total)),frozenIq:describe(iq),rawHistogram:Array.from({length:49},(_,value)=>({value,n:group.filter(r=>r.total===value).length})).filter(x=>x.n),iqHistogram:[...new Set(iq)].sort((a,b)=>a-b).map(value=>({value,n:iq.filter(x=>x===value).length}))};}),
  references:{clinical:records.filter(r=>r.s.externalReference?.kind==="clinical").length,online:records.filter(r=>r.s.externalReference?.kind==="online").length,status:"Frivilliga självrapporter; separata källtyper. Inte verifierade ankare."}};
}
