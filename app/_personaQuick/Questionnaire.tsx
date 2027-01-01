"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { QuickTest } from "../../content/persona-quick-tests";
import { landingProduct } from "../_analytics/firstParty";
import { recordProductProgress, restartProductMetrics } from "../_analytics/testEvents";
import s from "../persona/_ipip/persona.module.css";
import q from "./quick.module.css";
import { questionsFor, reflectionsFor } from "./reflection";

const options = ["Nästan aldrig", "Sällan", "Ibland", "Ofta", "Nästan alltid"];

export default function Questionnaire({ test, children }: { test: QuickTest; children: ReactNode }) {
  const [step, setStep] = useState(-1);
  const [answers, setAnswers] = useState<number[]>([]);
  const focus = useRef<HTMLHeadingElement>(null);
  const questions = questionsFor(test);
  const product = landingProduct(test.route);
  const total = questions.length;

  useEffect(() => {
    if (step < 0) return;
    focus.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [step]);

  function start() {
    if (product) restartProductMetrics(product);
    setAnswers([]);
    setStep(0);
  }

  if (step < 0) return <>
    <section className={q.intro}>
      <div className={s.kicker}>Gratis snabbtest · {total} frågor</div>
      <h1>{test.h1}</h1>
      <p>{test.intro}</p>
      <button className={s.primary} onClick={start}>Starta snabbtestet <span aria-hidden="true">→</span></button>
      <small>Gratis resultat direkt · Inget konto</small>
      <div className={q.note}>En förenklad övning för egen reflektion. Snabbtestet är inte ett validerat psykometriskt instrument.</div>
    </section>
    {children}
  </>;

  if (step === total) return <>
    <section className={q.result}>
      <div className={s.kicker}>Ditt gratisresultat · {total} av {total} svar</div>
      <h1 ref={focus} tabIndex={-1}>Tre saker att utforska</h1>
      <p>Här är tre förslag utifrån dina svar. Välj ett som känns träffsäkert och prova det i vardagen. Snabbtestet är en reflektionsövning och saknar psykometrisk validering.</p>
      <ol>{reflectionsFor(test, answers).map(({ name, text }, i) =>
        <li key={name}><span aria-hidden="true">0{i + 1}</span><div><h2>{name}</h2><p>{text}</p></div></li>)}</ol>
      <div className={q.exercise}><strong>Prova i veckan</strong><p>{test.followUp}</p></div>
      <button className={s.textLink} onClick={start}>Gör om snabbtestet</button>
    </section>
    {children}
  </>;

  return <section className={s.test}>
    <div className={s.progress}><span>Fråga {step + 1} av {total}</span><span>Snabbtest</span></div>
    <progress aria-label="Aktuell fråga" value={step + 1} max={total} />
    <p className={s.instruction}>Hur ofta stämmer det här för dig i vardagen?</p>
    <h1 key={step} ref={focus} tabIndex={-1} id="question"><span className="sr-only">Fråga {step + 1} av {total}. </span>{questions[step].text}</h1>
    <form onSubmit={event => {
      event.preventDefault();
      if (answers[step] === undefined) return;
      if (product) recordProductProgress(product, step + 1, total);
      setStep(step + 1);
    }}>
      <fieldset key={step} className={q.choices} aria-labelledby="question">
        {options.map((label, value) => <label key={label}>
          <input type="radio" name="frequency" value={value} checked={answers[step] === value}
            onChange={() => { const next = [...answers]; next[step] = value; setAnswers(next); }} />
          {label}
        </label>)}
      </fieldset>
      <div className={s.testNav}>
        <button type="button" disabled={step === 0} onClick={() => setStep(step - 1)}>← Tillbaka</button>
        <button className={s.primary} type="submit" disabled={answers[step] === undefined}>
          {step + 1 === total ? "Visa resultat" : "Nästa"} <span aria-hidden="true">→</span>
        </button>
      </div>
    </form>
  </section>;
}
