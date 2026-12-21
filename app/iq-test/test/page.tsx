"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { NewsletterAfterResult } from "../../_components/NewsletterSignup";
import PaywallCheckoutCTA from "../../_components/PaywallCheckoutCTA";
import { hasPaidReturn, usePaymentRecovery } from "../../_components/usePaymentRecovery";
import { useTestAnalytics } from "../../_analytics/useTestAnalytics";
import { purchaseEvent } from "../../_analytics/testEvents";
import { FullAnalysis } from "./ReportView";
import { useTestAccountCheckout } from "../../_components/useTestAccountCheckout";
import { IQ_TEST_STRIPE_URL } from "./payment";
import { areaNames, areas, buildProfileReport, calculate, emptyAnswers, emptyResponseTimes, parseState, PRICE_SEK, questions, STATE_VERSION, STORAGE_KEY, type MatrixVisual, type Result } from "./model";

const button = "inline-flex min-h-12 items-center justify-center rounded-xl px-5 py-3 text-center font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-900";
const secondary = `${button} border border-neutral-300 bg-white text-neutral-900 hover:bg-neutral-100`;
const section = "mt-8 space-y-5 rounded-2xl border border-neutral-200 bg-white p-5 leading-7 shadow-sm sm:p-6";

function Matrix({ visual }: { visual: MatrixVisual }) {
  return <div aria-label="Mönstermatris" className={`grid w-full max-w-[19rem] gap-2 rounded-xl border border-neutral-200 bg-[#fafaf8] p-3 lg:mx-auto lg:max-w-[28rem] lg:gap-3 lg:p-4 ${visual.size === 2 ? "grid-cols-2" : "grid-cols-3"}`}>
    {visual.cells.map((cell, index) => <div key={`${cell}-${index}`} className="flex min-h-14 items-center justify-center overflow-hidden rounded-lg border border-neutral-200 bg-white px-1 text-xl font-semibold tracking-[.1em] text-neutral-900 sm:min-h-16 sm:text-2xl">{cell}</div>)}
  </div>;
}

function LockedProfilePreview({ result }: { result: Result }) {
  return <div className="rounded-2xl border border-white/15 bg-white/5 p-4"><div className="flex items-center justify-between gap-3"><p className="font-semibold">Din kognitiva profil</p><span className="text-xs font-semibold text-[#d9e6da]">🔒 Låst</span></div><p className="mt-1 text-sm leading-6 text-neutral-200">Fem områden med personliga resultat väntar.</p><div className="mt-4 space-y-3" aria-label="Låst förhandsvisning av kognitiv profil">{areas.map(area => <div key={area} className="relative overflow-hidden"><div className="mb-1 flex justify-between gap-3 text-xs text-neutral-300"><span>{areaNames[area]}</span><span>🔒</span></div><div className="h-2 overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full bg-[#b9d5bd] blur-[3px]" style={{ width: `${Math.max(12, result.scores[area])}%` }} /></div><div className="absolute inset-0 bg-[#18241e]/25 backdrop-blur-[1px]" /></div>)}</div></div>;
}

export default function IqTestPage() {
  const [index, setIndex] = useState(0); const [answers, setAnswers] = useState<number[]>(emptyAnswers); const [responseTimes, setResponseTimes] = useState<number[]>(emptyResponseTimes); const [unlocked, setUnlocked] = useState(false);
  const { paywallRef, ...tracking } = useTestAnalytics("iq_test", questions.length);
  const [hydrated, setHydrated] = useState(false); const [editing, setEditing] = useState(false); const [analysing, setAnalysing] = useState(false); const [analysisStep, setAnalysisStep] = useState(0); const [transitioning, setTransitioning] = useState(false); const [storageUnavailable, setStorageUnavailable] = useState(false); const [checkoutUnavailable, setCheckoutUnavailable] = useState(false);
  const answerLock = useRef(false); const timer = useRef<ReturnType<typeof setTimeout> | null>(null); const startedQuestionAt = useRef(0); const heading = useRef<HTMLHeadingElement>(null); const moveFocus = useRef(false);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- synchronizes browser-only persisted test state after hydration.
    try { const saved = parseState(localStorage.getItem(STORAGE_KEY)); if (saved) { setAnswers(saved.answers); setIndex(saved.index); setUnlocked(saved.unlocked); setResponseTimes(saved.responseTimes); } }
    catch { setStorageUnavailable(true); }
    if (new URLSearchParams(window.location.search).get("paid") === "true") { purchaseEvent("iq_test"); setUnlocked(true); window.history.replaceState({}, "", window.location.pathname); }
    startedQuestionAt.current = Date.now(); setHydrated(true);
  }, []);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- reports a non-critical storage failure without affecting the test.
  useEffect(() => { if (!hydrated) return; try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: STATE_VERSION, index, answers, unlocked, responseTimes })); } catch { setStorageUnavailable(true); } }, [answers, hydrated, index, responseTimes, unlocked]);
  const payment = usePaymentRecovery(STORAGE_KEY, unlocked, setUnlocked);
  const complete = answers.every(answer => answer >= 0); const answered = answers.filter(answer => answer >= 0).length; const showResult = complete && !editing && !analysing;
  const result = useMemo(() => complete ? calculate(answers) : null, [answers, complete]);
  const report = useMemo(() => result ? buildProfileReport(result) : null, [result]);
  useEffect(() => { if (showResult && !unlocked) tracking.teaser(); }, [showResult, tracking, unlocked]);
  useEffect(() => { if (moveFocus.current) { heading.current?.focus({ preventScroll: true }); moveFocus.current = false; } }, [index, showResult]);
  useEffect(() => {
    if (!analysing) return;
    const timers = [setTimeout(() => setAnalysisStep(1), 1000), setTimeout(() => setAnalysisStep(2), 2200), setTimeout(() => { moveFocus.current = true; setAnalysing(false); }, 3600)];
    return () => timers.forEach(clearTimeout);
  }, [analysing]);

  function choose(value: number) {
    if (answerLock.current) return;
    answerLock.current = true; setTransitioning(true);
    const next = answers.map((answer, position) => position === index ? value : answer); const nextTimes = responseTimes.map((time, position) => position === index ? Math.max(0, Math.round((Date.now() - startedQuestionAt.current) / 1000)) : time);
    tracking.answer(answered + (answers[index] < 0 ? 1 : 0), index + 1, answers[index] < 0); setAnswers(next); setResponseTimes(nextTimes); setEditing(true);
    timer.current = setTimeout(() => { moveFocus.current = true; if (index < questions.length - 1) { setIndex(index + 1); startedQuestionAt.current = Date.now(); } else if (next.every(answer => answer >= 0)) { setEditing(false); setAnalysisStep(0); setAnalysing(true); } else { const nextIndex = next.findIndex(answer => answer < 0); setIndex(nextIndex); startedQuestionAt.current = Date.now(); } answerLock.current = false; setTransitioning(false); timer.current = null; }, 220);
  }
  function restart() { if(process.env.NEXT_PUBLIC_IQ2_LAUNCH_APPROVED==="true"){window.location.assign("/iq-test/test?ny=1");return;} tracking.restart(); setCheckoutUnavailable(false); setIndex(0); setAnswers(emptyAnswers()); setResponseTimes(emptyResponseTimes()); setUnlocked(hasPaidReturn(STORAGE_KEY)); setEditing(false); setAnalysing(false); startedQuestionAt.current = Date.now(); moveFocus.current = true; try { localStorage.removeItem(STORAGE_KEY); } catch { setStorageUnavailable(true); } }
  const [accountCheckoutEnabled, setAccountCheckoutEnabled] = useState(false);
  const accountCheckout = useTestAccountCheckout("iq", answers, () => setCheckoutUnavailable(true), {questionVersion:"iq-questions-v2",reportVersion:"iq-report-v2"}, setAccountCheckoutEnabled);
  function checkout() {
    if (accountCheckout()) return;
    const checkoutState = { version: STATE_VERSION, index, answers, unlocked, responseTimes };
    if (!payment.prepareCheckout(checkoutState)) return;
    if (!IQ_TEST_STRIPE_URL.startsWith("https://buy.stripe.com/")) { setCheckoutUnavailable(true); return; }
    tracking.checkout(() => { window.location.assign(IQ_TEST_STRIPE_URL); });
  }

  if (!hydrated) return <p className="mt-6" role="status">Laddar testet…</p>;
  const current = questions[index];
  return <>
    {unlocked && <aside role="status" className="mt-6 rounded-xl border border-[#bfd2c3] bg-[#EFF5F2] p-4 leading-6 text-neutral-800"><strong>Ditt test är upplåst – du behöver inte betala igen.</strong>{complete ? <p className="mt-1">Din fullständiga analys visas nedan.</p> : <p className="mt-1">Svara på frågorna igen så öppnas hela analysen direkt efter sista svaret.</p>}</aside>}
    {payment.checkoutError && <p role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 leading-6">{payment.checkoutError}</p>}
    {storageUnavailable && <p role="status" className="mt-6 rounded-xl border border-neutral-300 bg-neutral-50 p-4 text-sm leading-6">Webbläsaren kan inte spara testet. Lämna inte sidan om du vill behålla dina svar.</p>}
    {showResult && accountCheckoutEnabled && <p className="mt-6 text-sm leading-6 text-neutral-600">Vid köp sparas svaren krypterat på servern i sju dagar. Efter köpet kan du frivilligt spara analysen på ditt konto. Svarstiderna skickas inte till servern.</p>}
    {analysing && <section data-flow="analysis" className={section} aria-busy="true" aria-live="polite" aria-labelledby="analysis-heading"><p className="text-sm font-semibold uppercase tracking-[.14em] text-[#27666A]">Din analys är på väg</p><h2 ref={heading} tabIndex={-1} id="analysis-heading" className="text-3xl font-semibold leading-tight outline-none">Vi analyserar dina svar</h2><div className="space-y-3">{["Analyserar dina svar…", "Väger samman fem kognitiva områden…", "Väger in uppgifternas svårighetsgrad…"].map((text, position) => <p key={text} className={position <= analysisStep ? "text-neutral-900" : "text-neutral-400"}>✓ {text}</p>)}</div></section>}
    {!showResult && !analysing && <section data-flow="question" data-nosnippet className={section} aria-labelledby="question-heading"><div className="flex flex-wrap justify-between gap-x-4 gap-y-1 text-sm text-neutral-600"><span>Fråga {index + 1} av {questions.length}</span><span>{answered} av {questions.length} besvarade</span></div><progress aria-label="Besvarade frågor" value={answered} max={questions.length} className="h-2 w-full accent-[#27666A]" /><p className="text-sm font-medium text-[#27666A]">{areaNames[current.area]}</p><h2 ref={heading} tabIndex={-1} id="question-heading" className="text-xl font-semibold leading-snug outline-none sm:text-2xl">{current.prompt}</h2><div className={current.visual ? "space-y-5 lg:mx-auto lg:max-w-[40rem]" : ""}>{current.visual && <Matrix visual={current.visual} />}<div role="group" aria-labelledby="question-heading" className={current.visual ? "grid grid-cols-2 gap-3 lg:gap-2.5" : "space-y-2"}><p className={current.visual ? "col-span-2 text-sm text-neutral-600" : "text-sm text-neutral-600"}>Välj det svar som passar bäst.</p>{current.options.map((option, value) => <button type="button" key={`${current.id}-${option}`} disabled={transitioning} aria-pressed={answers[index] === value} onClick={() => choose(value)} className={current.visual ? `flex min-h-28 flex-col items-center justify-center gap-2 rounded-xl border p-3 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#27666A] lg:min-h-24 lg:p-2.5 ${answers[index] === value ? "border-[#27666A] bg-[#EFF5F2] font-semibold" : "border-neutral-300 bg-white hover:bg-neutral-50"}` : `flex min-h-12 w-full items-center gap-3 rounded-xl border p-3 text-left leading-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#27666A] ${answers[index] === value ? "border-[#27666A] bg-[#EFF5F2] font-semibold" : "border-neutral-300 bg-white hover:bg-neutral-50"}`}><span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-current text-sm">{String.fromCharCode(65 + value)}</span>{current.visual ? <span className="overflow-hidden text-2xl font-semibold tracking-[.1em] text-neutral-900 sm:text-3xl">{option}</span> : <span>{option}</span>}</button>)}</div></div><button type="button" disabled={index === 0 || transitioning} onClick={() => { moveFocus.current = true; setIndex(index - 1); startedQuestionAt.current = Date.now(); }} className={`${secondary} disabled:cursor-not-allowed disabled:opacity-40`}>Tillbaka</button><p className="text-xs leading-5 text-neutral-500">{accountCheckoutEnabled ? "Svaren och svarstiderna sparas lokalt i den här webbläsaren. Vid köp sparas svaren även krypterat på servern i sju dagar. Efter köpet kan du frivilligt spara analysen på ditt konto. Svarstiderna skickas inte till servern." : "Svaren och svarstiderna sparas endast lokalt i den här webbläsaren."}</p></section>}
    {showResult && result && report && <div data-iq-result>{!unlocked ? <section data-flow="paywall" ref={paywallRef} className="mt-8 space-y-6 rounded-[20px] bg-[#18241e] px-[18px] py-6 leading-7 text-white sm:px-6" aria-labelledby="result-heading"><div><p className="text-sm font-semibold uppercase tracking-[.14em] text-[#d9e6da]">Ditt IQ-estimat</p><h2 ref={heading} tabIndex={-1} id="result-heading" className="mt-1 text-3xl font-semibold leading-tight outline-none sm:text-4xl">IQ-estimat: {result.iqEstimate}</h2><p className="mt-3 text-sm leading-6 text-neutral-200">Detta är ett orienterande estimat baserat på din prestation i testet och är inte ett kliniskt normerat IQ-resultat.</p></div><div className="rounded-2xl border border-white/15 bg-white/5 p-4"><p className="font-semibold">Din totalsiffra berättar inte hela historien.</p><p className="mt-2 text-sm leading-6 text-neutral-100">{report.teaser.replace("Din totalsiffra berättar inte hela historien. ", "")}</p></div><div className="h-px bg-white/15" aria-hidden="true" /><div className="space-y-4"><div><h3 className="text-xl font-semibold">Se vad som finns bakom din IQ-siffra</h3><p className="mt-1 text-sm leading-6 text-neutral-200">Två personer kan få samma IQ-estimat men ha helt olika kognitiva profiler. Din fullständiga analys visar hur just ditt resultat är uppbyggt.</p></div><div className="grid gap-3 sm:grid-cols-2"><div className="rounded-2xl border border-white/15 bg-white/5 p-4"><p className="font-semibold">Din starkaste relativa förmåga</p><p className="mt-2 text-sm text-[#d9e6da]">🔒 Låst</p></div><div className="rounded-2xl border border-white/15 bg-white/5 p-4"><p className="font-semibold">Området som påverkade resultatet mest</p><p className="mt-2 text-sm text-[#d9e6da]">🔒 Låst</p></div></div><LockedProfilePreview result={result} /><div className="grid gap-3 sm:grid-cols-2"><div className="rounded-2xl border border-white/15 bg-white/5 p-4"><p className="font-semibold">Profilens jämnhet</p><p className="mt-2 text-sm text-[#d9e6da]">🔒 Låst</p></div><div className="rounded-2xl border border-white/15 bg-white/5 p-4"><p className="font-semibold">Dina personliga resultatinsikter</p><p className="mt-2 text-sm text-[#d9e6da]">🔒 Låst</p></div></div><div className="rounded-2xl border border-white/15 bg-white/5 p-4"><p className="font-semibold">Din fullständiga tolkning</p><p className="mt-2 text-sm text-[#d9e6da]">🔒 Låst</p></div><div className="pt-2"><PaywallCheckoutCTA onClick={checkout} label={<>Lås upp hela IQ-analysen – {PRICE_SEK}{"\u00a0"}kr</>} trustText="Säker betalning · Engångsbetalning · Ingen prenumeration" trustClassName="text-xs leading-5" /></div>{checkoutUnavailable && <p role="status" className="rounded-xl border border-[#d9e6da]/30 bg-white/5 p-3 text-sm text-neutral-100">{accountCheckoutEnabled ? "Köpet kunde inte öppnas just nu. Dina svar finns kvar. Försök igen om en stund." : "Betalning är inte konfigurerad ännu. Lägg in IQ-testets Stripe Payment Link för att öppna checkout. Dina svar finns kvar här."}</p>}</div><button type="button" onClick={restart} className="pt-2 text-sm text-neutral-300 underline underline-offset-4 hover:text-white">Gör om testet</button></section> : <NewsletterAfterResult><FullAnalysis result={result} report={report} /></NewsletterAfterResult>}</div>}
    {showResult && <div className="mt-6 flex flex-wrap gap-3"><button type="button" onClick={() => { moveFocus.current = true; setEditing(true); setIndex(0); startedQuestionAt.current = Date.now(); }} className={secondary}>Granska mina svar</button><button type="button" onClick={restart} className={secondary}>Börja om</button></div>}
  </>;
}
