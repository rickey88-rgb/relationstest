"use client";
import { useState } from "react";
import type { Question } from "../../iq2/types";
import { ConnectionNotice, TestHeader, QuestionStage } from "../../iq2/QuestionLayout";
import { MemoryScreen, type MemoryPhase } from "../../iq2/Memory";
import Intro from "../../iq2/Intro";
import Paywall from "../../iq2/Paywall";
import s from "../../iq2/iq2.module.css";
import u from "../../iq2/testUx.module.css";

const noop=()=>{};
export default function LayoutAudit({questions}:{questions:Question[]}) {
  const [mode,setMode]=useState<"all"|"intro"|"wall"|"limited">("all"),[index,setIndex]=useState(-1),[memoryPhase,setMemoryPhase]=useState<MemoryPhase>("ready");
  const [connectionError,setConnectionError]=useState(false);
  const error=connectionError?<ConnectionNotice message="Anslutningen avbröts. Ditt val finns kvar. Återanslut för att spara det. Testtiden fortsätter." onRetry={noop}/>:undefined;
  return <><nav aria-label="Lokal granskningskontroll" style={{padding:8,background:"#202636",color:"white",display:"flex",alignItems:"center",gap:12,flexWrap:"wrap"}}>
    <select aria-label="Vy" value={mode} onChange={event=>setMode(event.target.value as typeof mode)}><option value="all">Alla uppgifter</option><option value="intro">Instruktion</option><option value="wall">Betalvägg</option><option value="limited">Otillräckligt underlag</option></select>
    <select aria-label="Uppgift" value={index} onChange={event=>setIndex(Number(event.target.value))}><option value={-1}>Samtliga 48</option>{questions.map((q,i)=><option key={q.id} value={i}>{i+1} {q.id}</option>)}</select>
    <select aria-label="Minnesfas" value={memoryPhase} onChange={event=>setMemoryPhase(event.target.value as MemoryPhase)}>{["ready","playing","answer","interrupted"].map(phase=><option key={phase} value={phase}>{phase}</option>)}</select>
    <label><input type="checkbox" checked={connectionError} onChange={event=>setConnectionError(event.target.checked)}/> Sparfel</label>
  </nav>
  {mode==="intro"?<Intro preview review consent={false} onConsent={noop} onStart={noop} busy={false}/>:mode==="wall"||mode==="limited"?<Paywall teaser={{answered:mode==="limited"?12:48,areas:6,observation:"Exempel på sammanfattning av försöket.",eligible:mode==="wall"}} commerce review attemptId="layout-example" onCheckout={noop} onRestart={noop} busy={false}/>:questions.map((question,i)=>index!==-1&&index!==i?null:<div key={question.id} className={`${s.root} ${u.testRoot}`} data-audit-item={question.id}>
    <TestHeader index={i} area={question.area} remaining={1700000}/>
    {question.memory?<MemoryScreen question={question} phase={memoryPhase} lit={memoryPhase==="playing"?[2]:[]} values={memoryPhase==="answer"?Array.from({length:question.memory.count},(_,k)=>question.memory!.mode==="positions"?k:1):[]} disabled={connectionError} play={noop} input={noop} undo={noop} submit={noop} interrupt={noop} error={error}/>:<QuestionStage question={question} selected={null} disabled={connectionError} onAnswer={noop} error={error}/>}
  </div>)}
  </>;
}
