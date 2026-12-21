"use client";
import { memo, useEffect, useRef, useState, type ReactNode, type Ref } from "react";
import type { Question } from "./types";
import { ConnectionNotice, QuestionLayout } from "./QuestionLayout";
import Icon from "./Icon";
import u from "./testUx.module.css";
import s from "./iq2.module.css";
import { clearMemoryDraft, readMemoryDraft, saveMemoryDraft } from "./memory-draft";

export type MemoryPhase="ready"|"loading"|"playing"|"answer"|"interrupted";

export function MemoryScreen({question,phase,lit,values,disabled,play,input,undo,submit,interrupt,error,headingRef}:{
  question:Question;phase:MemoryPhase;lit:number[];values:number[];disabled:boolean;play:()=>void;input:(n:number)=>void;undo:()=>void;submit:()=>void;interrupt:()=>void;error?:ReactNode;headingRef?:Ref<HTMLHeadingElement>;
}) {
  const spec=question.memory!,visual=spec.mode==="visual"||spec.mode==="positions";
  const title=<h1 className={u.questionTitle} ref={headingRef} tabIndex={-1} data-qa-title>{question.emphasis==="reverse"?<>Ange siffrorna i <strong className={u.reverseEmphasis}>OMVÄND</strong> ordning.</>:question.prompt}</h1>;
  const ready=phase==="ready"||phase==="loading";
  const answering=phase==="answer";
  let content:ReactNode,controls:ReactNode;
  if(ready){
    content=<div className={u.memoryReady}>{title}<div className={u.memoryEmblem}><Icon name="memory"/></div><p className={u.memoryHeadline}>Se. Minns. Återge.</p><p>{spec.count} {visual?"positioner":"siffror"} visas {spec.mode==="positions"?"samtidigt i 3 sekunder":`en i taget i ${(spec.on/1000).toLocaleString("sv-SE")} sekunder, med ${(spec.gap/1000).toLocaleString("sv-SE")} sekunders mellanrum`}.</p></div>;
    controls=<div className={u.memoryControls}><p className={u.answerLabel}>Förbered dig</p><p>Visningen kan inte spelas upp igen. Stanna i den här fliken.</p><button className={`${s.button} ${u.memoryAction}`} disabled={phase==="loading"||disabled} onClick={play}>{phase==="loading"?"Förbereder…":"Starta"}</button></div>;
  } else if(phase==="interrupted"){
    content=<div className={u.memoryReady}>{title}<div className={u.memoryEmblem}><Icon name="shield"/></div><p className={u.memoryHeadline}>Visningen avbröts</p><p>Momentet markeras som tekniskt stört och räknas inte som ett vanligt felsvar. Sekvensen visas inte igen.</p></div>;
    controls=<div className={u.memoryControls}><button className={`${s.button} ${u.memoryAction}`} disabled={disabled} onClick={interrupt}>Fortsätt</button></div>;
  } else {
    content=<div className={u.memoryDisplay}>{title}<p className={u.memoryStatus} aria-live="polite">{answering?`${values.length} av ${spec.count} inmatade`:"Fokusera på visningen"}</p>
      {visual?<div className={u.memoryGrid} data-grid={spec.grid} style={{gridTemplateColumns:`repeat(${spec.grid},minmax(0,1fr))`}} data-qa-graphic>
        {Array.from({length:spec.grid**2},(_,i)=><button key={i} className={u.memoryCell} data-lit={lit.includes(i)} aria-label={`Ruta ${i+1}`} aria-pressed={answering&&values.includes(i)} disabled={!answering||disabled} onClick={()=>input(i)}>{answering&&values.includes(i)?spec.mode==="positions"?"•":values.flatMap((v,k)=>v===i?[k+1]:[]).join(","):""}</button>)}
      </div>:answering?<div className={u.answerDigits} aria-live="polite">{values.join(" ")||" "}</div>:<div className={u.memoryDigit} aria-label="Siffervisning" data-qa-graphic>{lit[0]??" "}</div>}
    </div>;
    controls=<div className={u.memoryControls}>{answering?<><p className={u.answerLabel}>{visual?"Återge positionerna":"Återge siffrorna"}</p>{!visual&&<div className={u.keypad} data-qa-options>{[1,2,3,4,5,6,7,8,9,0].map(n=><button key={n} className={u.memoryCell} disabled={disabled} onClick={()=>input(n)} data-qa-option>{n}</button>)}</div>}<div className={u.memoryButtons}><button className={`${s.button} ${s.secondary}`} disabled={!values.length||disabled} onClick={undo}>Radera senaste</button><button className={s.button} disabled={values.length!==spec.count||disabled} onClick={submit}>Bekräfta svar</button></div></>:<p className={u.memoryStatus}>Sekvensen visas. Svarsyta öppnas efteråt.</p>}</div>;
  }
  return <QuestionLayout question={question} kind="memory" answers={controls} error={error}>{content}</QuestionLayout>;
}

const Memory = memo(function Memory({question,attemptId,alreadyStarted,begin,checkStart,answer,disabled,error,headingRef}:{question:Question;attemptId:string;alreadyStarted:boolean;begin:()=>Promise<number[]>;checkStart:()=>Promise<boolean>;answer:(value:number[]|null,interrupted?:boolean)=>void;disabled:boolean;error?:ReactNode;headingRef?:Ref<HTMLHeadingElement>}) {
  const spec=question.memory!;
  // Only a completed exposure may restore its response entry. A reloaded or
  // interrupted presentation never replays the protected sequence.
  const [draft]=useState(()=>alreadyStarted?readMemoryDraft(attemptId,question.id):null);
  const [phase,setPhase]=useState<MemoryPhase>(alreadyStarted?draft?"answer":"interrupted":"ready"),[lit,setLit]=useState<number[]>([]),[values,setValues]=useState<number[]>(draft?.values??[]);
  const [startError,setStartError]=useState("");
  const sequence=useRef<number[]>([]),start=useRef(0),last=useRef(0),valuesRef=useRef(draft?.values??[]),playLock=useRef(false);
  useEffect(()=>{
    if(phase!=="playing")return;
    let frame=0;
    let displayed=-2;
    const interrupt=()=>{sequence.current=[];setLit([]);clearMemoryDraft(attemptId,question.id);setPhase("interrupted");};
    const visibility=()=>{if(document.visibilityState!=="visible")interrupt();};
    const duration=spec.mode==="positions"?spec.on:spec.count*(spec.on+spec.gap)-spec.gap;
    const tick=(now:number)=>{
      if(now-last.current>220){interrupt();return;}
      last.current=now;const elapsed=now-start.current;
      if(elapsed>=duration){sequence.current=[];setLit([]);saveMemoryDraft(attemptId,question.id,[]);setPhase("answer");return;}
      if(spec.mode==="positions"){if(displayed!==0){displayed=0;setLit(sequence.current);}}
      else {const index=Math.floor(elapsed/(spec.on+spec.gap)),on=elapsed%(spec.on+spec.gap)<spec.on,next=on?index:-1;if(next!==displayed){displayed=next;setLit(on?[sequence.current[index]]:[]);}}
      frame=requestAnimationFrame(tick);
    };
    frame=requestAnimationFrame(tick);document.addEventListener("visibilitychange",visibility);window.addEventListener("offline",interrupt);window.addEventListener("pagehide",interrupt);
    return ()=>{cancelAnimationFrame(frame);document.removeEventListener("visibilitychange",visibility);window.removeEventListener("offline",interrupt);window.removeEventListener("pagehide",interrupt);};
  },[phase,spec,attemptId,question.id]);
  async function play(){
    if(playLock.current||phase!=="ready"||disabled)return;
    playLock.current=true;
    setPhase("loading");setStartError("");clearMemoryDraft(attemptId,question.id);
    try{sequence.current=await begin();if(document.visibilityState!=="visible"){sequence.current=[];setPhase("interrupted");return;}start.current=performance.now();last.current=start.current;setPhase("playing");}
    catch{
      try{if(await checkStart()){setPhase("interrupted");return;}}catch{/* Unknown delivery; do not replay a started server exposure. */}
      setStartError("Visningen kunde inte hämtas. Kontrollera anslutningen och försök starta momentet igen.");setPhase("ready");
    }finally{playLock.current=false;}
  }
  function updateValues(next:number[]){valuesRef.current=next;setValues(next);saveMemoryDraft(attemptId,question.id,next);}
  function input(n:number){if(phase!=="answer"||disabled)return;const old=valuesRef.current,next=spec.mode==="positions"&&old.includes(n)?old.filter(v=>v!==n):old.length<spec.count?[...old,n]:old;updateValues(next);}
  return <MemoryScreen question={question} phase={phase} lit={lit} values={values} disabled={disabled} play={play} input={input} undo={()=>updateValues(valuesRef.current.slice(0,-1))} submit={()=>answer(valuesRef.current)} interrupt={()=>answer(null,true)} error={error||startError&&<ConnectionNotice message={startError}/>} headingRef={headingRef}/>;
});
export default Memory;
