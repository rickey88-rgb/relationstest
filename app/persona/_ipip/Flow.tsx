"use client";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { instruction, options, questions } from "./bank";
import Analysis from "./Analysis";
import { complete, type Answer } from "./score";
import { advance,blank,readDraft,removeDraft,saveDraft,type Draft } from "./draft";
import Results, { type Parts } from "./Results";
import { recordProductProgress, restartProductMetrics } from "../../_analytics/testEvents";
import s from "./persona.module.css";

const subscribe=()=>()=>{};
export default function Flow(props:Parts){
  const mounted=useSyncExternalStore(subscribe,()=>true,()=>false);
  return mounted?<Session {...props}/>:<div className={s.test} role="status">Öppnar testet…</div>;
}
function Session(parts:Parts){
  const [restored]=useState(readDraft);
  const [draft,setDraft]=useState<Draft>(restored??blank()),[saving,setSaving]=useState(!!restored);
  const [error,setError]=useState(""),[picked,setPicked]=useState<number|null>(null);
  const [analysing,setAnalysing]=useState(false);
  const reveal=useCallback(()=>setAnalysing(false),[]);
  const profile=useMemo(()=>draft.result?complete(draft.answers):null,[draft]);
  const timer=useRef<number|null>(null);
  const heading=useRef<HTMLHeadingElement>(null);
  const history=useRef<number[]>([]);
  const wasResult=useRef(false);
  useEffect(()=>{
    return ()=>{if(timer.current!==null)window.clearTimeout(timer.current);};
  },[]);
  useEffect(()=>{
    const returningFromResult=wasResult.current&&!draft.result;
    wasResult.current=draft.result;
    heading.current?.focus({preventScroll:true});
    const touch=window.matchMedia("(pointer: coarse)").matches;
    if(draft.result || ((touch || returningFromResult) && window.scrollY>80))window.scrollTo(0,0);
  },[draft,analysing]);
  function persist(d:Draft){
    try{saveDraft(d);}
    catch{setSaving(false);setError("Webbläsaren kunde inte spara dina svar. Fortsätt med den här fliken öppen.");}
  }
  function change(d:Draft){
    setDraft(d);setError("");
    if(saving)persist(d);
  }
  function cancel(){
    if(timer.current!==null)window.clearTimeout(timer.current);
    timer.current=null;setPicked(null);
  }
  function back(){
    cancel();
    const index=history.current.pop()??(draft.result?draft.index:Math.max(0,draft.index-1));
    change({...draft,index,result:false,review:draft.answers.every(a=>a!==null)});
  }
  function choose(answer:Answer){
    if(draft.result||timer.current!==null)return;
    const d=advance(draft,answer);
    if(answer===null && d.index===draft.index){
      setError("Det här är det sista obesvarade påståendet. Du kan pausa eller gå tillbaka. Alla svar behövs för resultatet.");
      return;
    }
    const finish=()=>{
      history.current.push(draft.index);
      if(history.current.length>240)history.current.shift();
      if(answer!==null && draft.answers[draft.index]===null){
        recordProductProgress("persona_test",d.answers.filter(a=>a!==null).length,questions.length);
      }
      // Only a newly completed set of answers gets the introduction, never a restored or revised result.
      if(d.result&&draft.answers[draft.index]===null)setAnalysing(true);
      timer.current=null;setPicked(null);change(d);
    };
    if(answer===null){finish();return;}
    setPicked(answer);
    if(saving)persist(d);
    timer.current=window.setTimeout(finish,180);
  }
  useEffect(()=>{
    function key(e:KeyboardEvent){
      if(draft.result||e.repeat||e.altKey||e.metaKey||e.ctrlKey||e.shiftKey)return;
      if(/^[1-5]$/.test(e.key)){e.preventDefault();choose(Number(e.key));}
      if(e.key==="ArrowLeft"&&(draft.index>0||history.current.length)){e.preventDefault();back();}
    }
    document.addEventListener("keydown",key);
    return ()=>document.removeEventListener("keydown",key);
  });
  function reset(){
    cancel();history.current=[];restartProductMetrics("persona_test");
    setSaving(false);setDraft(blank());setError("");
    if(window.scrollY>80)window.scrollTo(0,0);
    try{removeDraft();}catch{setError("Det gick inte att radera den lokala kopian. Kontrollera webbplatsdata i din webbläsare.");}
  }

  const {answers,index}=draft;
  const count=answers.filter(v=>v!==null).length;
  const storage=<div className={s.storage}>
    <label><input type="checkbox" checked={saving} disabled={picked!==null} onChange={e=>{
      const enabled=e.target.checked;setSaving(enabled);setError("");
      if(enabled)persist(draft);
      else try{removeDraft();}catch{setError("Det gick inte att ta bort utkastet. Rensa webbplatsdata för att ta bort det.");}
    }}/>Spara mina svar i den här webbläsaren</label>
    <p>{saving?"Svaren kan läsas av andra som använder samma webbläsare. Utkastet upphör efter sju dagars inaktivitet.":"Utan sparning försvinner svaren när du lämnar sidan."}</p>
    {count>0&&<details><summary>Radera svar och börja om</summary><button onClick={reset}>Radera alla mina lokala svar</button></details>}
  </div>;
  if(profile&&analysing)return <Analysis profile={profile} onDone={reveal}/>;
  if(profile)return <>
    <div className={s.results}>
      <Results {...parts} heading={heading} profile={profile} answers={answers as number[]} saving={saving}/>
      <button className={s.textLink} onClick={back}>← Gå tillbaka och ändra svar</button>
      {storage}{error&&<p role="alert">{error}</p>}
    </div>
  </>;
  const selected=picked??answers[index];
  return <section className={s.test}>
    <div className={s.progress}><span>Påstående {index+1} av 120</span><span>{count} besvarade</span></div>
    <progress max={120} value={count} aria-label="Besvarade påståenden"/>
    <p className={s.instruction}>{draft.review&&count<120?"Du har "+(120-count)+" obesvarade påståenden kvar.":instruction}</p>
    <h1 key={index} id="fraga" ref={heading} tabIndex={-1}><span className={s.sr}>{index+1} av 120. </span>{questions[index].text}</h1>
    <div role="group" aria-labelledby="fraga" className={s.answers}>
      {options.map((label,i)=><button key={i} aria-pressed={selected===i+1} aria-keyshortcuts={String(i+1)} onClick={()=>choose(i+1)}>
        <span aria-hidden="true">{i+1}</span>{label}{selected===i+1&&<b aria-hidden="true">✓</b>}
      </button>)}
    </div>
    <div className={s.testNav}>
      <button onClick={back} disabled={!index&&!draft.review}>← Tillbaka</button>
      {answers[index]!==null?<button onClick={()=>choose(answers[index])}>Behåll svar →</button>:<button onClick={()=>choose(null)}>Hoppa över →</button>}
    </div>
    {error&&<p role="alert">{error}</p>}
    <p className={s.keys}>Svara med tangenterna 1–5. Gå tillbaka med vänsterpil.</p>
    {storage}
  </section>;
}
