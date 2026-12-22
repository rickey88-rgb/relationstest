"use client";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { View } from "./types";
import Memory from "./Memory";
import Analysis from "./Analysis";
import Intro from "./Intro";
import Paywall from "./Paywall";
import TestLoading from "./TestLoading";
import { ConnectionNotice, QuestionStage, TestHeader } from "./QuestionLayout";
import { clearMemoryDraft } from "./memory-draft";
import { forgetIq2Attempt, hasIq2Attempt, iq2Transport, useDirectIq } from "./transport";
import { recordIq2Metric } from "../../_analytics/testEvents";
import { resetGa4IqStages } from "../../_analytics/ga4Web";
import { rememberIqPurchase } from "../../_lib/testAccounts/directClient";
import s from "./iq2.module.css";
import u from "./testUx.module.css";

const pendingKey="rv-iq2-unsent";
export const ANSWER_FEEDBACK_MS=150;
const REQUEST_TIMEOUT_MS=9000;
type PendingAnswer={action:"answer";attemptId:string;index:number;questionId:string;value:number|number[]|null;interrupted:boolean};
type ApiView=View&{idle?:boolean;sequence?:number[]};
type Transition={from:number;clickAt:number;requestMs:number;responseAt:number;serverTiming:string};
class ConnectionError extends Error {constructor(readonly retryable:boolean){super("Connection unavailable");}}

async function request(body?:Record<string,unknown>,preview=false){
  const started=performance.now(),controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),REQUEST_TIMEOUT_MS);
  try{
    const {response,value}=await iq2Transport(body,preview,controller.signal);
    if(!response.ok)throw new ConnectionError(response.status===409||response.status===408||response.status===429||response.status>=500);
    return {value:value as ApiView,requestMs:performance.now()-started,serverTiming:response.headers?.get("server-timing")??""};
  }catch(error){throw error instanceof ConnectionError?error:new ConnectionError(true);}
  finally{clearTimeout(timeout);}
}
function savedPending():PendingAnswer|null {
  try{
    const value=JSON.parse(sessionStorage.getItem(pendingKey)??"null") as PendingAnswer|null;
    return value?.action==="answer"&&typeof value.attemptId==="string"&&typeof value.questionId==="string"&&Number.isInteger(value.index)?value:null;
  }catch{return null;}
}
function rememberPending(value:PendingAnswer){try{sessionStorage.setItem(pendingKey,JSON.stringify(value));}catch{}}
function clearPending(value:PendingAnswer){try{sessionStorage.removeItem(pendingKey);}catch{}clearMemoryDraft(value.attemptId,value.questionId);}
async function sendAnswer(body:PendingAnswer,preview:boolean){
  let result;
  try{result=await request(body,preview);}
  catch(error){
    if(!(error instanceof ConnectionError)||!error.retryable||typeof navigator!=="undefined"&&navigator.onLine===false)throw error;
    // The same logical submission may be retried after an uncertain write.
    // Its attempt and question IDs ensure that a committed answer is immutable.
    await new Promise(resolve=>setTimeout(resolve,250));result=await request(body,preview);
  }
  if(result.value.attemptId!==body.attemptId||!result.value.finished&&result.value.index<=body.index)throw new ConnectionError(false);
  return result;
}
const pendingMessage="Anslutningen avbröts. Ditt val finns kvar. Återanslut för att spara det. Testtiden fortsätter.";
const connectionMessage="Testet kunde inte hämtas just nu. Kontrollera anslutningen och försök igen.";

type ReviewActions=(attemptId:string,busy:boolean)=>ReactNode;
export default function Engine({preview=false,review=false,reviewActions}:{preview?:boolean;review?:boolean;reviewActions?:ReviewActions}){
  const [state,setState]=useState<View|null>(null),[loaded,setLoaded]=useState(false),[error,setError]=useState(""),[busy,setBusy]=useState(false),[selected,setSelected]=useState<number|null>(null),[remaining,setRemaining]=useState(0);
  const [calibrationConsent,setCalibrationConsent]=useState(false),[finalizing,setFinalizing]=useState(false),[analysisDone,setAnalysisDone]=useState<string|null>(null);
  const [performanceSample,setPerformanceSample]=useState("");
  const analysisAttempt=state?.attemptId;
  const completeAnalysis=useCallback(()=>{if(analysisAttempt){try{sessionStorage.setItem("iq2-analysis-seen",analysisAttempt);}catch{}setAnalysisDone(analysisAttempt);}},[analysisAttempt]);
  const lock=useRef(false),memoryRequest=useRef(false),anchor=useRef({attemptId:"",remaining:0,at:0,wall:0}),heading=useRef<HTMLHeadingElement>(null),pending=useRef<PendingAnswer|null>(null),timeoutRequested=useRef(false),transition=useRef<Transition|null>(null);
  const timeLeft=useCallback(()=>Math.max(0,anchor.current.remaining-Math.max(performance.now()-anchor.current.at,Date.now()-anchor.current.wall)),[]);
  const accept=useCallback((value:View)=>{
    // A server response may be delayed. Never add the time spent waiting for
    // it back to the existing countdown for this attempt.
    const left=Math.max(0,value.deadline-value.now),next=anchor.current.attemptId===value.attemptId?Math.min(timeLeft(),left):left;
    anchor.current={attemptId:value.attemptId,remaining:next,at:performance.now(),wall:Date.now()};setRemaining(next);setState(value);setSelected(null);
  },[timeLeft]);
  const reconnect=useCallback(async()=>{
    if(lock.current||memoryRequest.current)return;lock.current=true;setBusy(true);
    try{
      setError("");const saved=pending.current??savedPending();pending.current=saved;
      if(saved){const reply=await sendAnswer(saved,preview);clearPending(saved);pending.current=null;accept(reply.value);}
      else {const {value}=await request(undefined,preview);if(value.idle&&anchor.current.attemptId)throw new ConnectionError(false);if(!value.idle)accept(value);}
    }catch{setError(pending.current?pendingMessage:connectionMessage);}
    finally{setLoaded(true);lock.current=false;setBusy(false);}
  },[accept,preview]);
  useEffect(()=>{
    // A new visitor has no server-side attempt to recover without a token.
    if(useDirectIq(preview)&&!hasIq2Attempt()&&!savedPending()){setLoaded(true);return;}
    void reconnect();
  },[reconnect,preview]);
  useEffect(()=>{
    if(!state||state.finished)return;
    const tick=()=>{
      const left=timeLeft();setRemaining(left);
      if(left===0&&!lock.current&&!memoryRequest.current&&!timeoutRequested.current){
        timeoutRequested.current=true;setFinalizing(true);
        if(pending.current){void reconnect();return;}
        lock.current=true;void request(undefined,preview).then(({value})=>{if(value.idle)throw new ConnectionError(false);accept(value);}).catch(()=>setError("Tiden är slut. Anslut igen för att hämta din analys.")).finally(()=>{lock.current=false;});
      }
    };
    const id=setInterval(tick,250);return()=>clearInterval(id);
  },[state,accept,reconnect,timeLeft,preview]);
  useEffect(()=>{const visible=()=>{if(document.visibilityState==="visible")void reconnect();};document.addEventListener("visibilitychange",visible);window.addEventListener("online",visible);return()=>{document.removeEventListener("visibilitychange",visible);window.removeEventListener("online",visible);};},[reconnect]);
  useEffect(()=>{
    if(!state||preview)return;
    recordIq2Metric(state.attemptId,"test_start");
    const answered=state.finished?(state.teaser?.answered??0):state.index;
    if(answered>=12)recordIq2Metric(state.attemptId,"test_progress_25");
    if(answered>=24)recordIq2Metric(state.attemptId,"test_progress_50");
    if(answered>=36)recordIq2Metric(state.attemptId,"test_progress_75");
    if(answered===48)recordIq2Metric(state.attemptId,"test_complete");
    if(state.finished&&state.teaser?.eligible){
      recordIq2Metric(state.attemptId,"iq2_qualified");
      let seen=false;try{seen=sessionStorage.getItem("iq2-analysis-seen")===state.attemptId;}catch{}
      if(seen||analysisDone===state.attemptId)recordIq2Metric(state.attemptId,"paywall_view");
    }
  },[state,preview,analysisDone]);
  useEffect(()=>{heading.current?.focus({preventScroll:true});window.scrollTo({top:0});},[state?.index]);
  useEffect(()=>{
    const sample=transition.current;
    if(!review||!sample||!state||state.finished||state.index<=sample.from)return;
    transition.current=null;
    let second=0;
    // Two frames include the first paint of the new question, without relying
    // on an automation tool's polling interval. The attribute is QA-only.
    const first=requestAnimationFrame(()=>{second=requestAnimationFrame(()=>setPerformanceSample(JSON.stringify({from:sample.from+1,to:state.index+1,totalMs:Math.round(performance.now()-sample.clickAt),requestMs:Math.round(sample.requestMs),renderMs:Math.round(performance.now()-sample.responseAt),serverTiming:sample.serverTiming})));});
    return()=>{cancelAnimationFrame(first);if(second)cancelAnimationFrame(second);};
  },[state,review]);
  async function start(){
    if(lock.current||pending.current)return;lock.current=true;setBusy(true);setError("");
    try{const {value}=await request({action:state?.finished?"new":"start",calibrationConsent:!review&&calibrationConsent},preview);timeoutRequested.current=false;setFinalizing(false);setPerformanceSample("");if(!preview)resetGa4IqStages();accept(value);}
    catch{setError(connectionMessage);}finally{lock.current=false;setBusy(false);}
  }
  const answer=useCallback(async(value:number|number[]|null,interrupted=false)=>{
    if(!state||!state.question||lock.current||pending.current||timeLeft()<=0)return;
    const clickAt=performance.now();lock.current=true;setBusy(true);if(typeof value==="number")setSelected(value);setError("");
    const body:PendingAnswer={action:"answer",attemptId:state.attemptId,index:state.index,questionId:state.question.id,value,interrupted};pending.current=body;rememberPending(body);
    if(state.index===47)setFinalizing(true);
    try{
      const [reply]=await Promise.all([sendAnswer(body,preview),new Promise(resolve=>setTimeout(resolve,ANSWER_FEEDBACK_MS))]);
      if(review)transition.current={from:state.index,clickAt,requestMs:reply.requestMs,responseAt:performance.now(),serverTiming:reply.serverTiming};
      clearPending(body);pending.current=null;accept(reply.value);
    }catch{setError(pendingMessage);}finally{lock.current=false;setBusy(false);}
  },[state,timeLeft,accept,preview,review]);
  const beginMemory=useCallback(async()=>{
    if(!state?.question||memoryRequest.current||lock.current||timeLeft()<=0)throw new ConnectionError(false);
    memoryRequest.current=true;
    try{const {value}=await request({action:"memory",attemptId:state.attemptId,index:state.index,questionId:state.question.id},preview);if(!value.sequence||value.attemptId!==state.attemptId||value.index!==state.index)throw new ConnectionError(false);return value.sequence;}
    finally{memoryRequest.current=false;}
  },[state,timeLeft,preview]);
  const checkMemoryStart=useCallback(async()=>{
    const {value}=await request(undefined,preview);if(value.idle||value.attemptId!==state?.attemptId)throw new ConnectionError(false);
    accept(value);return value.memoryStarted||value.finished||value.index!==state.index;
  },[state,accept,preview]);
  async function checkout(){
    if(lock.current)return;lock.current=true;setBusy(true);setError("");
    try{const {response,value}=await iq2Transport({action:"checkout",consent:true},preview);if(!response.ok||!value.url||new URL(value.url).origin!=="https://checkout.stripe.com")throw Error();rememberIqPurchase(value);if(!preview&&state)recordIq2Metric(state.attemptId,"test_checkout");window.location.assign(value.url);}
    catch{setError("Betalningen är inte tillgänglig. Din analys finns kvar.");setBusy(false);lock.current=false;}
  }
  function exitTest(){
    if(!state||state.finished)return;
    lock.current=true;
    const unsent=pending.current??savedPending();
    if(unsent?.attemptId===state.attemptId){clearPending(unsent);pending.current=null;}
    if(state.question)clearMemoryDraft(state.attemptId,state.question.id);
    forgetIq2Attempt(state.attemptId);
    window.location.replace("/");
  }
  const errorBox=error&&<ConnectionNotice message={error} busy={busy} onRetry={()=>void reconnect()}/>;
  if(!loaded||!state&&pending.current)return <TestLoading waiting={!!error} error={errorBox}/>;
  if(!state)return <Intro preview={preview} review={review} consent={calibrationConsent} onConsent={setCalibrationConsent} onStart={start} busy={busy} error={errorBox}/>;
  if((state.finished||finalizing)&&!error&&analysisDone!==state.attemptId){let seen=false;try{seen=sessionStorage.getItem("iq2-analysis-seen")===state.attemptId;}catch{}if(!seen)return <div data-iq2-flow className={s.root}><Analysis done={completeAnalysis} ready={state.finished}/></div>;}
  if(state.finished)return <Paywall teaser={state.teaser} commerce={state.commerce} review={review} attemptId={state.attemptId} onCheckout={checkout} onRestart={start} busy={busy} error={errorBox} reviewActions={state.teaser?.eligible?reviewActions?.(state.attemptId,busy):undefined}/>;
  const question=state.question!;
  const disabled=busy||pending.current!==null||remaining<=0;
  return <div data-iq2-flow data-iq2-performance={review?performanceSample:undefined} className={`${s.root} ${u.testRoot}`}>
    <TestHeader index={state.index} area={question.area} remaining={remaining} onExit={exitTest}/>
    {question.memory?<Memory key={question.id} attemptId={state.attemptId} question={question} headingRef={heading} alreadyStarted={state.memoryStarted} disabled={disabled} begin={beginMemory} checkStart={checkMemoryStart} answer={answer} error={errorBox}/>:<QuestionStage question={question} headingRef={heading} selected={selected} disabled={disabled||selected!==null} onAnswer={answer} error={errorBox}/>}
  </div>;
}
