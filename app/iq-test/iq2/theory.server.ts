import "server-only";
import parameters from "./theory-parameters.json";
import { AREAS, type Area } from "./types";
export type Parameter={id:string;area:string;a:number;b:number;c:number};
export const MODEL=parameters;
export function validateParameters(items:Parameter[]){
 if(items.length!==48||new Set(items.map(x=>x.id)).size!==48)throw Error("Invalid model");
 for(const area of AREAS)if(items.filter(x=>x.area===area).length!==8)throw Error("Invalid model");
 items.forEach((x,i)=>{if(x.id!==MODEL.items[i].id||x.area!==MODEL.items[i].area||![x.a,x.b,x.c].every(Number.isFinite)||x.a<.3||x.a>3||Math.abs(x.b)>5||x.c<0||x.c>.35)throw Error("Invalid model");});
}
export const probability=(p:Parameter,theta:number)=>p.c+(1-p.c)/(1+Math.exp(-p.a*(theta-p.b)));
export function adjusted(values:number[],items:Parameter[]=MODEL.items){
 return AREAS.reduce((sum,area)=>{const indexes=items.flatMap((x,i)=>x.area===area?[i]:[]),chance=indexes.reduce((s,i)=>s+items[i].c,0);return sum+(indexes.reduce((s,i)=>s+values[i],0)-chance)/(8-chance);},0)/6;
}
export function theoreticalEstimate(values:number[],items:Parameter[]=MODEL.items){
 validateParameters(items);if(values.length!==48||values.some(x=>x!==0&&x!==1))throw Error("Invalid responses");
 const q=adjusted(values,items),curve=(theta:number)=>adjusted(items.map(x=>probability(x,theta)),items);
 if(q<=curve(-2))return {adjusted:q,theta:-2,iq:70,range:"below" as const};
 if(q>=curve(2))return {adjusted:q,theta:2,iq:130,range:"above" as const};
 let lo=-2,hi=2;for(let i=0;i<60;i++){const mid=(lo+hi)/2;if(curve(mid)<q)lo=mid;else hi=mid;}
 const theta=(lo+hi)/2;return {adjusted:q,theta,iq:Math.round(100+15*theta),range:"within" as const};
}
export const MIN_ANSWERS=36;
export function sufficient(axes:{area:Area;answered:number;interrupted:number}[]){return axes.reduce((n,a)=>n+a.answered,0)>=MIN_ANSWERS&&axes.filter(a=>a.answered>=4).length>=5&&axes.every(a=>a.interrupted===0);}
