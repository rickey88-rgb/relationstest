import "server-only";
import { bank } from "./bank.server";
import { score, teaser, hasApprovedCalibration } from "./scoring.server";
import { expire, type Session } from "./session";
import type { View } from "./types";
import { canonicalIndex, CURRENT_ORDER, orderVersion, presentationVersion } from "./order";
import { designQuestion } from "./presentation.server";
export const commerceEnabled=()=>process.env.IQ2_LAUNCH_APPROVED==="true"&&hasApprovedCalibration();
export function view(s:Session,now:number):View {
 expire(s,now);
 if(s.finished&&!s.result){const report=score(s.answers);s.result={...report,version:{...report.version,order:orderVersion(s.versions),presentation:presentationVersion(s.versions)}};}
 return {attemptId:s.id,now,deadline:s.deadline,index:s.index,question:s.finished?null:designQuestion(bank[canonicalIndex(s.versions,s.index)],presentationVersion(s.versions)),memoryStarted:s.memoryStartedAt!==null,finished:s.finished,commerce:commerceEnabled(),order:orderVersion(s.versions),presentation:presentationVersion(s.versions),...(s.finished?{teaser:teaser(s.result!)}:{})};
}
export function mutate(s:Session,body:Record<string,unknown>,now:number) {
 expire(s,now);if(s.finished)return {};
 // Duplicate retries are acknowledgements. Future indexes and stale writes cannot change answers.
 if(!Number.isInteger(body.index)||body.index!==s.index)return {};
 const canonical=canonicalIndex(s.versions,s.index),q=bank[canonical];
 const currentOrder=orderVersion(s.versions)===CURRENT_ORDER;
 if((currentOrder||body.questionId!==undefined)&&body.questionId!==q.id)throw Error("Question mismatch");
 if(body.action==="memory") {if(!q.memory||s.memoryStartedAt!==null)throw Error("Sequence unavailable");s.memoryStartedAt=now;return {sequence:q.sequence};}
 if(body.action!=="answer")throw Error("Invalid action");
 const interrupted=body.interrupted===true&&!!q.memory;
 const value=body.value;
 if(q.memory){
   if(!interrupted){if(s.memoryStartedAt===null)throw Error("Sequence unavailable");const exposure=q.memory.mode==="positions"?q.memory.on:q.memory.count*(q.memory.on+q.memory.gap)-q.memory.gap;
     if(now<s.memoryStartedAt+exposure)throw Error("Sequence in progress");
     if(!Array.isArray(value)||value.length!==q.memory.count||value.some(v=>!Number.isInteger(v)||v<0||v> (q.memory!.mode==="visual"?8:q.memory!.mode==="positions"?15:9))||(q.memory.mode==="positions"&&new Set(value).size!==value.length))throw Error("Invalid response");
   }
 }else if(!Number.isInteger(value)||(value as number)<0||(value as number)>=q.options.length)throw Error("Invalid response");
 const answer={value:interrupted?null:value as number|number[],ms:Math.max(0,now-s.shownAt),...(interrupted?{interrupted:true}:{})};
 if(currentOrder)s.answers[canonical]={...answer,itemId:q.id};else s.answers.push(answer);
 s.index++;s.shownAt=now;s.memoryStartedAt=null;if(s.index===48)s.finished=true;return {};
}
