import { SHORT, type Axis } from "./types";
const coordinate=(value:number)=>Math.round(value*1000)/1000;
export const radarPoint=(index:number,radius:number,cx=180,cy=150)=>[coordinate(cx+Math.sin(index*Math.PI/3)*radius),coordinate(cy-Math.cos(index*Math.PI/3)*radius)];
export function Hexagon({axes,decorative=false}:{axes?:Axis[];decorative?:boolean}){
 const polygon=(r:number)=>Array.from({length:6},(_,i)=>radarPoint(i,r).join(",")).join(" ");
 return <svg viewBox="0 0 360 310" role={decorative?undefined:"img"} aria-hidden={decorative||undefined} aria-label={decorative?undefined:"Kognitiv signatur. Skala 0–8 rätt per område; exakta värden finns i delresultaten."}>
 {[.25,.5,.75,1].map(s=><polygon key={s} points={polygon(s*102)} fill="none" stroke="currentColor" opacity=".15"/>)}
 {Array.from({length:6},(_,i)=>{const [x,y]=radarPoint(i,102);return <line key={i} x1="180" y1="150" x2={x} y2={y} stroke="currentColor" opacity=".14"/>;})}
 <polygon points={axes?axes.map((a,i)=>radarPoint(i,a.correct/8*102).join(",")).join(" "):polygon(76)} fill="#4263EB" fillOpacity=".2" stroke="#6B87FF" strokeWidth="2"/>
 {axes?.map((a,i)=>{const [x,y]=radarPoint(i,128);return <g key={a.area}><circle cx={radarPoint(i,a.correct/8*102)[0]} cy={radarPoint(i,a.correct/8*102)[1]} r="3" fill="#6B87FF"/><text x={x} y={y+4} textAnchor="middle" fill="currentColor" fontSize="12">{SHORT[a.area]}</text></g>})}
 {!axes&&<><polygon points={polygon(48)} fill="none" stroke="#4263EB"/><circle cx="180" cy="150" r="5" fill="#4263EB"/></>}
 </svg>;
}
export function BellCurve({iq}:{iq:number|null}){
 const points=Array.from({length:121},(_,i)=>{const z=(i-60)/20;return [20+i*3,coordinate(130-Math.exp(-z*z/2)*105)];});
 const x=iq===null?null:20+(Math.max(55,Math.min(145,iq))-55)*4;
 return <svg viewBox="0 0 400 170" role="img" aria-label={iq===null?"Teoretisk normal referensfördelning. Inget IQ-estimat tillgängligt.":`Teoretisk normal referensfördelning med modellvärde ${iq} markerat. Inte uppmätt befolkningsdata.`}><path d={`M20 130 L${points.map(p=>p.join(" ")).join(" L")} L380 130Z`} fill="#4263EB" fillOpacity=".15"/><polyline points={points.map(p=>p.join(",")).join(" ")} fill="none" stroke="#6B87FF" strokeWidth="2"/>{[70,85,100,115,130,145].map(n=><text key={n} x={20+(n-55)*4} y="154" textAnchor="middle" fill="currentColor" fontSize="11">{n}</text>)}{x!==null&&<line x1={x} x2={x} y1="15" y2="132" stroke="#6B87FF" strokeWidth="2" strokeDasharray="4 4"/>}</svg>;
}
