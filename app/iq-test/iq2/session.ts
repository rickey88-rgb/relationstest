import { DURATION, VERSION, type Answer, type Report } from "./types";
import { canonicalIds, CURRENT_ORDER, CURRENT_PRESENTATION } from "./order";
export type Session = { id:string; versions:typeof VERSION & {order?:string;presentation?:string}; startedAt:number; deadline:number; index:number; shownAt:number; answers:Answer[]; memoryStartedAt:number|null; finished:boolean; result?:Report; calibrationConsent?:boolean; calibrationArchived?:boolean; externalReference?:{kind:"clinical"|"online";value:number;year:number;consent:true}; checkout?:string; checkoutSecret?:string; checkoutCreatedAt?:number };
export function createSession(id:string,now:number):Session {
  return {id,versions:{...VERSION,order:CURRENT_ORDER,presentation:CURRENT_PRESENTATION},startedAt:now,deadline:now+DURATION,index:0,shownAt:now,
    answers:canonicalIds.map(itemId=>({itemId,value:null,ms:0})),memoryStartedAt:null,finished:false};
}
export function expire(session:Session,now:number) {if(now>=session.deadline){session.finished=true;while(session.answers.length<48)session.answers.push({value:null,ms:0});}return session;}
export function timerPhase(remaining:number){return remaining<=60000?"urgent":remaining<300000?"danger":remaining<=600000?"warning":"normal";}
