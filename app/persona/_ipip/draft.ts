import { questions, questionVersion } from "./bank";
import { entries, score, type Answer } from "./score";

export type Draft={answers:Answer[]; index:number; result:boolean; review:boolean};
const key="rv-persona-ipip-"+questionVersion;
const week=7*24*3600*1000;
export const blank=():Draft=>({answers:questions.map(()=>null),index:0,result:false,review:false});
export function removeDraft(){localStorage.removeItem(key);}
export function readDraft():Draft|null{
  try {
    const raw=localStorage.getItem(key);
    if(!raw)return null;
    const {version,expires,answers,index,result,review}=JSON.parse(raw);
    if(version!==questionVersion||!Number.isFinite(expires)||expires<=Date.now()||expires>Date.now()+week||
      !Number.isInteger(index)||index<0||index>=questions.length||
      typeof result!=="boolean"||typeof review!=="boolean")throw Error();
    const {missing}=score(entries(answers));
    if(result&&missing.length)throw Error();
    return {answers,index,result,review};
  } catch {try{removeDraft();}catch{}return null;}
}
export function saveDraft(draft:Draft){
  localStorage.setItem(key,JSON.stringify({...draft,version:questionVersion,expires:Date.now()+week}));
}
export function advance(d:Draft,answer:Answer):Draft{
  const answers=d.answers.slice();
  answers[d.index]=answer;
  const review=d.review||d.index===questions.length-1;
  if(!review)return {...d,answers,index:d.index+1};
  const next=answers.findIndex((a,i)=>i>d.index&&a===null);
  const index=next<0?answers.indexOf(null):next;
  return {answers,index:index<0?d.index:index,result:index<0,review};
}
