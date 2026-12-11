"use client";

import { NpfPremiumOffer, NpfResult, NpfScores } from "../../_components/NpfResult";
import { NewsletterAfterResult } from "../../_components/NewsletterSignup";
import PostPurchaseRecommendation from "../../_components/PostPurchaseRecommendation";

import { hasPaidReturn, usePaymentRecovery } from "../../_components/usePaymentRecovery";

import { useNpfResultMeasurement, useTestAnalytics } from "../../_analytics/useTestAnalytics";

import { useEffect, useMemo, useRef, useState } from "react";
import { answerLabels, areaNames, calculate, emptyAnswers, parseState, questions, symptomAreas, PRICE_SEK, STATE_VERSION, STORAGE_KEY } from "./model";
import { ADHD_STRIPE_URL } from "./payment";
import { npfLocalPreview, showNpfPreview } from "../../_content/npfLocalPreview";

import { personalFinding } from "./interpretation";
import AdhdReport from "./AdhdReport";
import { useAccountCheckout } from "./useAccountCheckout";

const button = "inline-flex min-h-12 items-center justify-center rounded-xl px-5 py-3 text-center font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-900";
const secondary = button + " border border-neutral-300 bg-white text-neutral-900 hover:bg-neutral-100";
const section = "mt-8 space-y-4 rounded-2xl border border-neutral-200 p-5 leading-7 sm:p-6";

// These labels are shown only while the existing client-side analysis sequence is active.
const analysisSteps = [
  "Sammanställer dina svar…",
  "Jämför de fem ADHD-relaterade områdena…",
  "Väger in vardagspåverkan och återkommande mönster…",
  "Identifierar det personliga fynd som stöds av dina svar…",
  "Förbereder din profil…",
];

export default function ADHDSelfTestPage() {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>(emptyAnswers);
  const [unlocked, setUnlocked] = useState(false);
  const tracking = useTestAnalytics("adhd_test", questions.length);
  const { resultRef, offerRef } = useNpfResultMeasurement("adhd_test");
  const [hydrated, setHydrated] = useState(false);
  const [editing, setEditing] = useState(false);
  const [storageUnavailable, setStorageUnavailable] = useState(false);
  const [checkoutUnavailable, setCheckoutUnavailable] = useState(false);
  const [transitioning, setTransitioning] = useState(false);
  const answerLock = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const moveFocus = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const [analysisStep, setAnalysisStep] = useState<number | null>(null);
  const analyzing = analysisStep !== null;
  useEffect(() => {
    if (!analyzing) return;
    const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1000;
    const steps = [
      setTimeout(() => setAnalysisStep(1), delay),
      setTimeout(() => setAnalysisStep(2), delay * 2),
      setTimeout(() => setAnalysisStep(3), delay * 3),
      setTimeout(() => setAnalysisStep(4), delay * 4),
      setTimeout(() => { moveFocus.current = true; setAnalysisStep(null); }, delay * 5),
    ];
    return () => { steps.forEach(clearTimeout); };
  }, [analyzing]);

  useEffect(() => {
    if (showNpfPreview()) { setAnswers(questions.map((_, i) => i < 10 ? 4 : 1)); setHydrated(true); return; }
    try {
      const saved = parseState(localStorage.getItem(STORAGE_KEY));
      if (saved) { setAnswers(saved.answers); setIndex(saved.index); setUnlocked(saved.unlocked); }
    } catch { setStorageUnavailable(true); }
    const params = new URLSearchParams(window.location.search);
    if (params.get("paid") === "true") {
      tracking.purchase();
      setUnlocked(true);
      window.history.replaceState({}, "", window.location.pathname);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated || showNpfPreview()) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: STATE_VERSION, index, answers, unlocked })); }
    catch { setStorageUnavailable(true); }
  }, [index, answers, unlocked, hydrated]);

  const payment = usePaymentRecovery(STORAGE_KEY, unlocked, setUnlocked, !npfLocalPreview);

  const complete = answers.every((answer) => answer >= 0);
  const showResult = complete && !editing;
  const answeredCount = answers.filter((answer) => answer >= 0).length;
  const result = useMemo(() => complete ? calculate(answers) : null, [complete, answers]);
  const freeResult = result ? personalFinding(result) : null;
  useEffect(() => {
    if (moveFocus.current) { heading.current?.focus({ preventScroll: !showResult }); moveFocus.current = false; }
  }, [index, showResult, hydrated, analyzing]);

  function navigate(next: number) { moveFocus.current = true; setIndex(next); }
  function selectAnswer(value: number) {
    if (answerLock.current) return;
    tracking.answer(answers.filter(answer => answer >= 0).length + (answers[index] < 0 ? 1 : 0), index + 1);
    answerLock.current = true;
    setTransitioning(true);
    const next = answers.map((answer, i) => i === index ? value : answer);
    setAnswers(next);
    setEditing(true);
    timer.current = setTimeout(() => {
      moveFocus.current = true;
      if (index < questions.length - 1) setIndex(index + 1);
      else if (next.every(answer => answer >= 0)) { if (!unlocked) setAnalysisStep(0); setEditing(false); }
      else setIndex(next.findIndex(answer => answer < 0));
      answerLock.current = false;
      setTransitioning(false);
      timer.current = null;
    }, 220);
  }
  function restart() {
    tracking.restart();
    setAnalysisStep(null);
    setCheckoutUnavailable(false);
    setIndex(0); setAnswers(emptyAnswers()); setUnlocked(hasPaidReturn(STORAGE_KEY)); setEditing(false); moveFocus.current = true;
    try { localStorage.removeItem(STORAGE_KEY); } catch { setStorageUnavailable(true); }
  }
  const accountCheckout = useAccountCheckout(answers, () => setCheckoutUnavailable(true));
  function checkout() {
    if (npfLocalPreview) return;
    if (accountCheckout()) return;
    // Save before redirect; don't lose a purchased result when storage is blocked.
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: STATE_VERSION, index, answers, unlocked }));
      if (!parseState(localStorage.getItem(STORAGE_KEY))) throw new Error("storage unavailable");
    } catch { setStorageUnavailable(true); return; }
    if (!ADHD_STRIPE_URL.startsWith("https://buy.stripe.com/")) { setCheckoutUnavailable(true); return; }
    if (!payment.prepareCheckout({ version: STATE_VERSION, index, answers, unlocked })) return;
    tracking.checkout(() => { window.location.href = ADHD_STRIPE_URL; });
  }

  if (!hydrated) return <p className="mt-6" role="status">Laddar testet...</p>;
  return <>
      {npfLocalPreview && <p className="mt-5 rounded-xl border border-neutral-300 bg-neutral-50 p-3 text-sm">Lokal förhandsvisning. Betalning är avstängd.</p>}
      {unlocked && <div data-flow="inset" role="status" style={{ margin: "20px 0", padding: 16, border: "1px solid #ddd", borderRadius: 12, lineHeight: 1.6 }}><strong>Ditt test är upplåst – du behöver inte betala igen.</strong>{answers.every(answer => answer >= 0) ? <p>Din fullständiga analys visas nedan.</p> : <p>Tidigare svar saknas eller är ofullständiga i den här webbläsaren. Öppna testet i samma webbläsare som före betalningen, eller svara på frågorna här utan att köpa igen. Behöver du hjälp? Kontakta <a href="mailto:support@relationsvarning.se">support@relationsvarning.se</a>.</p>}</div>}
      {payment.checkoutError && <p role="alert" style={{ margin: "20px 0", lineHeight: 1.6 }}>{payment.checkoutError}</p>}

    {storageUnavailable && <p role="status" className="mt-6 rounded-xl border border-neutral-300 bg-neutral-50 p-4 text-sm leading-6">Webbläsaren kan inte spara testet. Du kan svara här, men återupptagning och betalning behöver fungerande lokal lagring. Lämna inte sidan om du vill behålla svaren.</p>}
    {!showResult && <section data-flow="question" data-nosnippet className={section} aria-labelledby="question-heading">
      <div className="flex flex-wrap justify-between gap-2 text-sm text-neutral-600"><span>Fråga {index + 1} av {questions.length}</span><span>{answeredCount} av {questions.length} besvarade</span></div>
      <progress aria-label="Besvarade frågor" value={answeredCount} max={questions.length} className="h-2 w-full accent-neutral-900" />
      <h2 ref={heading} tabIndex={-1} id="question-heading" className="text-xl font-semibold leading-snug outline-none sm:text-2xl">{questions[index].text}</h2>
      <div role="group" aria-labelledby="question-heading" className="space-y-2">
        <p className="text-sm text-neutral-600">Välj ett svar för att gå vidare.</p>
        {answerLabels.map((label, value) => <button type="button" key={label} disabled={transitioning} aria-pressed={answers[index] === value} onClick={() => selectAnswer(value)} onKeyDown={(event) => { if (event.repeat) event.preventDefault(); }} className={"flex min-h-12 w-full items-center rounded-xl border p-3 text-left leading-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 " + (answers[index] === value ? "border-neutral-900 bg-neutral-100 font-semibold" : "border-neutral-300 bg-white hover:bg-neutral-50")}>{label}{" "}</button>)}
      </div>
      <div className="flex flex-wrap gap-3 pt-2"><button type="button" disabled={index === 0 || transitioning} onClick={() => navigate(index - 1)} className={secondary + " disabled:cursor-not-allowed disabled:opacity-40"}>Tillbaka</button></div>
      <p className="text-xs leading-5 text-neutral-500">Svaren sparas lokalt i den här webbläsaren. Du kan ändra tidigare svar med Tillbaka.</p>
    </section>}
    {showResult && analyzing && !unlocked && <section data-flow="analysis" className={section} aria-labelledby="analysis-heading" aria-busy="true">
      <h2 id="analysis-heading" ref={heading} tabIndex={-1} className="text-xl font-semibold outline-none">Vi sammanställer din profil</h2>
      <p role="status" aria-live="polite">{analysisSteps[analysisStep ?? 0]}</p>
    </section>}
    {showResult && (!analyzing || unlocked) && result && <div data-adhd-result>
      {!unlocked ? <>
        <NpfResult heading={heading} resultRef={resultRef}>
          <NpfScores featured scores={[{ label: "ADHD-relaterat index", value: result.symptomIndex }]} />
          <h3 className="font-semibold">{result.level} i självskattningen</h3>
          {freeResult?.sentences.map(sentence => <p key={sentence}>{sentence}</p>)}
          <p>Indexet är genomsnittet av de fem områdena nedan. En högre poäng betyder att du oftare känner igen det frågorna beskriver.</p>
          <NpfScores scores={symptomAreas.map(area => ({ label: areaNames[area], value: result.scores[area] }))} />
          <h3 className="font-semibold">Vardag och tidigare erfarenheter</h3>
          <NpfScores scores={[{ label: areaNames.impact, value: result.scores.impact }]} />
          <p className="text-sm">Det här området sammanfattar dina svar om påverkan i vardagen och erfarenheter över tid. Det räknas separat från ADHD-indexet.</p>
        </NpfResult>
        <NpfPremiumOffer offerRef={offerRef} checkout={checkout} unavailable={checkoutUnavailable} preview={npfLocalPreview} price={`${PRICE_SEK} kr inkl. moms`} benefits={[
          "En personlig ADHD-profil som förklarar hur dina delresultat hänger ihop.",
          "Fördjupning om vardagspåverkan, tidigare erfarenheter och svar som nyanserar bilden.",
          "Konkreta vardagsstrategier utifrån de områden som framträder i dina svar.",
        ]} />
      </> : <AdhdReport result={result} heading={heading} />}
      <div className="mt-6 flex flex-wrap gap-3"><button type="button" onClick={() => { moveFocus.current = true; setEditing(true); setIndex(0); }} className={secondary}>Granska mina svar</button><button type="button" onClick={restart} className={secondary}>Börja om</button></div>
      {unlocked && <NewsletterAfterResult><PostPurchaseRecommendation sourceProduct="adhd_test" /></NewsletterAfterResult>}
    </div>}
  </>;
}
