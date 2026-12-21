"use client";
import { useEffect, useState } from "react";
import s from "./analysis.module.css";
const labels=["Svaren är bearbetade","Områdesresultaten är beräknade","Sammanställer din intelligensprofil","Din analys är klar"];
export default function Analysis({done,ready=true}:{done:()=>void;ready?:boolean}){
 const [phase,setPhase]=useState(0),[elapsed,setElapsed]=useState(false);
 useEffect(()=>{const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;const timers=[setTimeout(()=>setPhase(1),1000),setTimeout(()=>setPhase(2),2500),setTimeout(()=>setPhase(3),4000),setTimeout(()=>setElapsed(true),reduced?800:5000)];return()=>timers.forEach(clearTimeout);},[]);
 useEffect(()=>{if(ready&&elapsed)done();},[ready,elapsed,done]);
 return <main className={s.stage} aria-busy="true"><div className={s.art} aria-hidden="true"><svg viewBox="0 0 400 400"><defs><radialGradient id="iq-analysis-light"><stop stopColor="#4263eb" stopOpacity=".2"/><stop offset="1" stopColor="#4263eb" stopOpacity="0"/></radialGradient></defs><circle cx="200" cy="200" r="190" fill="url(#iq-analysis-light)"/>{Array.from({length:6},(_,i)=><g key={i} style={{transformOrigin:'200px 200px',transform:`rotate(${i*60}deg)`}}><path className={s.facet} style={{animationDelay:`${i*90}ms`}} d="M200 84 L300 142 L200 200 Z"/><circle className={s.dot} style={{animationDelay:`${i*100}ms`}} cx="200" cy="84" r="4"/></g>)}<path className={s.outline} d="M200 84 L300 142 L300 258 L200 316 L100 258 L100 142 Z"/></svg></div><p className={s.kicker}>SEX OMRÅDEN · EN HELHET</p><h1 role="status" aria-live="polite">{ready?labels[phase]:"Sparar och bearbetar dina svar"}</h1><p className={s.note}>{ready?"En presentation av din färdigberäknade analys.":"Din analys visas när svaren är sparade och beräknade."}</p></main>;
}
