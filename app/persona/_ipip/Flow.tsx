"use client";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { instruction, options, questions } from "./bank";
import Analysis from "./Analysis";
import { complete, type Answer, type Profile } from "./score";
import { advance,blank,readDraft,removeDraft,saveDraft,type Draft } from "./draft";
import { explanation,overview } from "./overview";
import { Chart } from "./Chart";
import { recordProductProgress, restartProductMetrics } from "../../_analytics/testEvents";
import { usePaywallMeasurement } from "../../_analytics/useTestAnalytics";
import { offer } from "./settings";
import { metric } from "./metrics";
import Checkout from "./Checkout";
import Card from "./Card";
import s from "./persona.module.css";

type Parts={sample:ReactNode;contents:ReactNode};
const subscribe=()=>()=>{};
export default function Flow(props:Parts){
  const mounted=useSyncExternalStore(subscribe,()=>true,()=>false);
  return mounted?<Session {...props}/>:<div className={s.test} role="status">Öppnar testet…</div>;
}
function Session({sample,contents}:Parts){
  const [restored]=useState(readDraft);
  const [draft,setDraft]=useState<Draft>(restored??blank()),[saving,setSaving]=useState(!!restored);
  const [error,setError]=useState(""),[picked,setPicked]=useState<number|null>(null);
  const [analysing,setAnalysing]=useState(false);
  const reveal=useCallback(()=>setAnalysing(false),[]);
  const profile=useMemo(()=>draft.result?complete(draft.answers):null,[draft]);
  const timer=useRef<number|null>(null);
  const heading=useRef<HTMLHeadingElement>(null);
  const history=useRef<number[]>([]);
  useEffect(()=>{
    return ()=>{if(timer.current!==null)window.clearTimeout(timer.current);};
  },[]);
  useEffect(()=>{
    heading.current?.focus({preventScroll:true});
    if(draft.result || window.scrollY>80)window.scrollTo(0,0);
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
      <h1 ref={heading} tabIndex={-1}>Din personlighetsprofil</h1>
      <Result profile={profile} answers={answers as number[]} contents={contents} sample={sample} saving={saving}/>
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
function Result({profile,answers,sample,contents,saving}:Parts&{profile:Profile;answers:number[];saving:boolean}){
  const [result]=useState(()=>overview(profile));
  const seen=useRef(false);
  const paywall=usePaywallMeasurement("persona_test");
  useEffect(()=>{if(!seen.current){metric("free_result_view");seen.current=true;}},[]);
  return <>
    <p className={s.lead}>{result.summary}</p>
    <div className={s.sample}>
      <div className={s.page}><p className={s.kicker}>Dina fem dimensioner</p><Chart bars={result.bars} labels/><p className={s.fine}>{explanation}</p></div>
      <div className={s.page}><p className={s.kicker}>En insikt att ta med dig</p><h2>{result.insight.title}</h2><p>{result.insight.text}</p>
        <a href="#premium" className={s.textLink}>Upptäck Persona Premium ↓</a></div>
    </div>
    <Card result={result}/>
    <section ref={paywall} id="premium" className={s.offer}>
      <p className={s.kicker}>Persona Premium · {offer.sek} kr</p>
      <h2>Din personlighet i <em>tio kapitel.</em></h2>
      <p className={s.lead}>Ditt grundresultat visar fem dimensioner. I Persona Premium ser du dem tillsammans i din personlighetsradar och får en personlig tolkning av alla 30 delområden.</p>
      <p className={s.lead}>I den fördjupade helhetsanalysen ser du hur dina styrkor, behov och blinda fläckar hänger ihop. Ta med dig konkreta råd till nästa svåra beslut eller viktiga samtal.</p>
      <a className={s.textLink+" "+s.toCheckout} href="#kop-rapport">Gå till köp · {offer.sek} kr ↓</a>
      <div className={s.columns}>{contents}</div>
      <h3>Så kan två drag samspela</h3>
      {sample}
      <a href="/persona/dev-ipip" target="_blank" rel="noreferrer" className={s.textLink}>Öppna hela exempelrapporten i en ny flik ↗</a>
      <div className={s.checkout} id="kop-rapport">
        <h3>Din rapport för {offer.sek} kr</h3><p>En betalning ger dig alla tio kapitel. Läs på webben eller ladda ned hela rapporten som PDF.</p>
        <p>Ladda också ned sammanfattningen <b>Din profil i korthet</b> som en separat PDF. Där har du din radar, dina styrkor och dina nästa steg på en sida.</p>
        <p className={s.fine}>Inget abonnemang. Du får ett mejl med instruktioner när rapporten är klar.</p>
        <Checkout answers={answers} saving={saving}/>
      </div>
    </section>
  </>;
}
