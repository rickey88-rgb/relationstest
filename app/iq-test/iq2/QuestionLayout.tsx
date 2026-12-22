import { memo, useRef, type ReactNode, type Ref } from "react";
import { LABELS, type Question } from "./types";
import { timerPhase } from "./session";
import Visual from "./Visual";
import u from "./testUx.module.css";
import s from "./iq2.module.css";

export function ConnectionNotice({message,busy=false,onRetry}:{message:string;busy?:boolean;onRetry?:()=>void}){
  return <div className={u.connectionError} role="alert"><p>{message}</p>{onRetry&&<button className={`${s.button} ${s.secondary}`} disabled={busy} onClick={onRetry}>Återanslut och spara</button>}</div>;
}

export function TestHeader({index,area,remaining,onExit}:{index:number;area:Question["area"];remaining:number;onExit?:()=>void}) {
  const dialog=useRef<HTMLDialogElement>(null);
  const seconds=Math.ceil(Math.max(0,remaining)/1000);
  return <header className={u.testHeader} data-qa-header>
    <div className={u.headerInner}>
      <div><div className={u.questionCount}>Fråga {index+1} / 48</div><div className={u.areaLabel}>{LABELS[area]}</div></div>
      <div className={u.headerProgress} aria-hidden="true"><div className={u.progressTrack}><span style={{width:`${index/48*100}%`}}/></div><span>{Math.round(index/48*100)} %</span></div>
      <div className={u.timerActions}>
        <div className={u.clock} data-phase={timerPhase(remaining)} role="timer" aria-label="Återstående testtid">{Math.floor(seconds/60)}:{String(seconds%60).padStart(2,"0")}</div>
        {onExit&&<button type="button" className={u.exitButton} aria-label="Avsluta testet" aria-haspopup="dialog" onClick={()=>dialog.current?.showModal()}>×</button>}
      </div>
    </div>
    <div className={u.mobileTrack} aria-hidden="true"><span style={{width:`${index/48*100}%`}}/></div>
    {onExit&&<dialog ref={dialog} className={u.exitDialog} aria-labelledby="iq2-exit-heading" aria-describedby="iq2-exit-description">
      <h2 id="iq2-exit-heading">Avsluta testet?</h2>
      <p id="iq2-exit-description">Om du avslutar avbryts ditt pågående test. Testtiden fortsätter medan den här rutan är öppen.</p>
      <div className={u.exitActions}>
        <button type="button" className={s.button} onClick={()=>dialog.current?.close()}>Fortsätt testet</button>
        <button type="button" className={`${s.button} ${s.secondary}`} onClick={onExit}>Avsluta och gå till startsidan</button>
      </div>
    </dialog>}
  </header>;
}

export function QuestionLayout({question,kind,children,answers,error}:{question:Question;kind:string;children:ReactNode;answers:ReactNode;error?:ReactNode}) {
  return <main className={u.stage} data-question={question.id} data-kind={kind} data-emphasis={question.emphasis} data-qa-stage>
    <section className={u.questionPane} aria-label="Uppgift" data-qa-question>{children}</section>
    <section className={u.answerPane} aria-label="Svar" data-qa-answer>{answers}{error}</section>
  </main>;
}

function Symbol({symbol}:{symbol:string}) {
  return <svg viewBox="0 0 42 42" className={u.mathSymbol} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3.3" strokeLinejoin="round">
    {symbol==="○"?<circle cx="21" cy="21" r="15"/>:symbol==="△"?<path d="M21 5 38 35H4Z"/>:<rect x="6" y="6" width="30" height="30" rx="1"/>}
  </svg>;
}
function Equation({expression,target=false}:{expression:string;target?:boolean}) {
  const accessible=expression.replaceAll("○","cirkel").replaceAll("△","triangel").replaceAll("□","kvadrat");
  return <div className={`${u.equation} ${target?u.equationTarget:""}`} role="img" aria-label={accessible}>
    {expression.split(" ").map((token,i)=>["○","△","□"].includes(token)?<Symbol key={i} symbol={token}/>:<span key={i} aria-hidden="true" data-token={token==="?"?"unknown":undefined}>{token}</span>)}
  </div>;
}

export function QuestionContent({question,headingRef}:{question:Question;headingRef?:Ref<HTMLHeadingElement>}) {
  const form=question.presentation;
  const graphic=!!(question.cells||question.stimulus);
  const title=<h1 ref={headingRef} tabIndex={-1} className={u.questionTitle} data-qa-title>{question.prompt}</h1>;
  if(form?.kind==="equations")return <div className={u.structured}>{title}<div className={u.equations}>{form.givens.map(expression=><Equation key={expression} expression={expression}/>)}<Equation expression={form.target} target/></div></div>;
  if(form?.kind==="analogy")return <div className={u.structured}>{title}<div className={u.analogy}><div>{form.first[0]} <b>:</b> {form.first[1]}</div><small>förhåller sig som</small><div>{form.second} <b>:</b> <span className={u.missingWord}>?</span></div></div></div>;
  if(form?.kind==="conditions")return <div className={u.structured}>{form.introduction&&<p className={u.conditionIntro}>{form.introduction}</p>}<ul className={u.conditions}>{form.conditions.map(condition=><li key={condition}>{condition}</li>)}</ul>{title}</div>;
  if(form?.kind==="sequence")return <div className={u.structured}>{question.hint&&<p className={u.conditionIntro}>{question.hint}</p>}{title}<div className={u.numberSequence} aria-label={form.numbers.join(", ")}>{form.numbers.map((number,i)=><span key={i} data-missing={number==="?"}>{number}</span>)}</div></div>;
  if(form?.kind==="statement")return <div className={u.structured}><blockquote className={u.statement}>{form.text}</blockquote>{title}</div>;
  return <div className={`${u.promptSurface} ${graphic?u.graphicPrompt:""}`}>{title}
    {question.cells&&<div className={u.matrix} data-columns={question.columns??3} data-numerical={question.cells.some(cell=>cell?.kind==="text")} style={{gridTemplateColumns:`repeat(${question.columns??3},minmax(0,1fr))`}} data-qa-graphic>
      {question.cells.map((cell,i)=><div className={u.matrixCell} key={i}>{cell?<Visual data={cell} tone={question.tone}/>:<span className={u.missingCell}>?</span>}</div>)}
    </div>}
    {question.stimulus&&<div className={u.stimulus} data-qa-graphic><Visual data={question.stimulus} tone={question.tone}/></div>}
  </div>;
}

export const QuestionStage = memo(function QuestionStage({question,headingRef,selected,disabled,onAnswer,error}:{question:Question;headingRef?:Ref<HTMLHeadingElement>;selected:number|null;disabled:boolean;onAnswer:(value:number)=>void;error?:ReactNode}) {
  const visual=question.options.some(option=>option.kind!=="text");
  return <QuestionLayout question={question} kind={visual?"visual":question.stimulus||question.cells?"graphic-text":"text"} error={error} answers={<div className={u.answerContent}>
    <p className={u.answerLabel}>Välj ett svar</p>
    <div className={u.options} data-visual={visual} data-count={question.options.length} data-qa-options>
      {question.options.map((option,i)=><button type="button" className={u.option} aria-label={option.kind==="text"?option.text:`Alternativ ${String.fromCharCode(65+i)}`} aria-pressed={selected===i} disabled={disabled} onClick={()=>onAnswer(i)} key={i} data-qa-option>
        <span className={u.optionLabel}>{String.fromCharCode(65+i)}</span><Visual data={option} tone={question.tone}/>
      </button>)}
    </div>
  </div>}><QuestionContent question={question} headingRef={headingRef}/></QuestionLayout>;
});
