"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useNpfResultMeasurement, useTestAnalytics } from "../_analytics/useTestAnalytics";
import { NewsletterAfterResult } from "../_components/NewsletterSignup";
import PostPurchaseRecommendation from "../_components/PostPurchaseRecommendation";
import { useTestAccountCheckout } from "../_components/useTestAccountCheckout";
import { npfLocalReview, products, type Product } from "./config";
import { NpfFreeSummary, NpfProfileOffer } from "./customer";
import NpfPreviewCard from "../_components/NpfPreviewCard";
import { freeResultEdition, npfPreview, type FreeResultEdition } from "../_lib/npfPreview";
import type { NpfPresentation } from "./presentation";

const FullReport = dynamic(() => import("./NpfReport"));
const panel = "mt-6 space-y-4 rounded-2xl border border-[#CFD9E7] bg-white p-5 leading-7 text-[#0B192C] sm:p-7";
const button = "inline-flex min-h-11 items-center rounded-xl border border-[#B8C9DF] bg-white px-4 py-2 font-semibold text-[#0B192C] disabled:opacity-45";
type TestConfig = {
  questions: readonly { text: string }[];
  answerLabels: readonly string[];
  overallLevel: (score: number) => string;
  parseState: (raw: string | null) => { answers: number[]; index: number; unlocked: boolean } | null;
  emptyAnswers: () => number[];
  storageKey: string;
  version: number;
};

async function receive(response: Response, product: Product) {
  if (!response.ok) return null;
  const { presentation } = await response.json() as { presentation?: NpfPresentation };
  return presentation?.version === "npf-profile-v2" && presentation.product === product ? presentation : null;
}

export default function NpfTest({ product, test }: { product: Product; test: TestConfig }) {
  const { questions, answerLabels, overallLevel, parseState, storageKey, emptyAnswers, version } = test;
  const data = products[product];
  const resultMarker = { ["data-" + product + "-result"]: "" };
  const [answers, setAnswers] = useState(emptyAnswers);
  const [index, setIndex] = useState(0);
  const [hydrated, setHydrated] = useState(false);
  const [edition, setEdition] = useState<FreeResultEdition>("preview-v1");
  const [editing, setEditing] = useState(false);
  const [transitioning, setTransitioning] = useState(false);
  const [analysis, setAnalysis] = useState(false);
  const [report, setReport] = useState<NpfPresentation | null>(null);
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [checkoutUnavailable, setCheckoutUnavailable] = useState(false);
  const [checkoutCancelled, setCheckoutCancelled] = useState(false);
  const [storageUnavailable, setStorageUnavailable] = useState(false);
  const [historical, setHistorical] = useState(false);
  const [recoveryAccess, setRecoveryAccess] = useState(false);
  const [recoveryBusy, setRecoveryBusy] = useState(false);
  const [review, setReview] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const wantsFocus = useRef(false);
  const lock = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tracking = useTestAnalytics(data.id, questions.length);
  const { resultRef, offerRef } = useNpfResultMeasurement(data.id);
  const accountCheckout = useTestAccountCheckout(product, answers, () => { setCheckoutUnavailable(true); setCheckoutBusy(false); });
  const localEndpoint = "/api/npf-local-checkout/" + product;
  const legacyEndpoint = "/api/npf-legacy/" + product;
  const answered = answers.filter(answer => answer >= 0).length;
  const result = answered === questions.length && !editing;
  const freeIndex = result ? answers.slice(0, 25).reduce((sum, item) => sum + item, 0) : 0;

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  useEffect(() => {
    const allowRetry = (event: PageTransitionEvent) => {
      if (event.persisted) setCheckoutBusy(false);
    };
    window.addEventListener("pageshow", allowRetry);
    return () => window.removeEventListener("pageshow", allowRetry);
  }, []);
  useEffect(() => {
    let cancelled = false;
    async function hydrate() {
      const query = new URLSearchParams(location.search);
      const reviewMode = npfLocalReview ? query.get("granska") : null;
      const cancelledCheckout = query.get("checkout") === "cancelled";
      if (cancelledCheckout) setCheckoutCancelled(true);
      if (reviewMode === "gratis" || reviewMode === "betalvagg") {
        setReview(reviewMode);
        setAnswers(questions.map((_, i) => i % 11 < 6 ? 4 : 2));
        setHydrated(true);
        return;
      }
      let saved: ReturnType<TestConfig["parseState"]> = null;
      let oldPurchase = query.get("paid") === "true" || query.get("recovery") === "success";
      const token = location.hash.startsWith("#aterstall=") ? location.hash.slice("#aterstall=".length) : "";
      if (token || query.has("paid") || query.has("recovery") || cancelledCheckout) history.replaceState(null, "", location.pathname);
      try {
        const rawState = localStorage.getItem(storageKey);
        saved = parseState(rawState);
        if (saved) setEdition(freeResultEdition(rawState, saved.answers));
        oldPurchase ||= saved?.unlocked === true || localStorage.getItem(storageKey + ":paid") === "true";
        if (saved) { setAnswers(saved.answers); setIndex(saved.index); }
        if (saved?.unlocked) localStorage.setItem(storageKey + ":paid", "true");
      } catch { setStorageUnavailable(true); }
      setHistorical(oldPurchase || Boolean(token));
      try {
        let restored = npfLocalReview ? await receive(await fetch(localEndpoint, { cache: "no-store" }), product) : null;
        const grantStatus = restored || token ? null : await fetch(legacyEndpoint, { cache: "no-store" });
        const hasGrant = Boolean(grantStatus?.ok && (await grantStatus.json()).available === true);
        if (!cancelled && hasGrant) { setHistorical(true); setRecoveryAccess(true); }
        if (!restored && ((hasGrant && saved?.answers.every(answer => answer >= 0)) || token)) {
          const recovered = await fetch(legacyEndpoint, {
            method: "POST", cache: "no-store", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ answers: saved?.answers, token }),
          });
          if (recovered.ok && !cancelled) { setHistorical(true); setRecoveryAccess(true); }
          restored = await receive(recovered, product);
        }
        if (!cancelled && restored) setReport(restored);
      } catch { /* Server access remains closed during an unavailable lookup. */ }
      finally { if (!cancelled) setHydrated(true); }
    }
    void hydrate();
    return () => { cancelled = true; };
  }, [product, questions, parseState, storageKey, localEndpoint, legacyEndpoint]);

  useEffect(() => {
    if (!hydrated || review) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify({ version, index, answers, unlocked: false, freeResultEdition: edition }));
    } catch { setStorageUnavailable(true); }
  }, [answers, index, review, version, storageKey, hydrated, edition]);

  useEffect(() => {
    if (!analysis) return;
    const timeout = setTimeout(() => {
      tracking.analysisView();
      wantsFocus.current = true;
      setAnalysis(false);
    }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1800);
    return () => clearTimeout(timeout);
  }, [analysis, tracking]);

  useEffect(() => {
    if (wantsFocus.current) { heading.current?.focus(); wantsFocus.current = false; }
  }, [index, result, analysis, hydrated, review]);
  useEffect(() => {
    if (review === "betalvagg") document.getElementById("betalvagg")?.scrollIntoView();
  }, [review]);
  useEffect(() => { if (report) tracking.resultView(); }, [report, tracking]);

  function selectAnswer(value: number) {
    if (lock.current) return;
    lock.current = true;
    setTransitioning(true);
    setEditing(true);
    tracking.answer(answered + (answers[index] < 0 ? 1 : 0), index + 1);
    const next = answers.map((item, position) => position === index ? value : item);
    setAnswers(next);
    timer.current = setTimeout(() => {
      wantsFocus.current = true;
      if (index < questions.length - 1) setIndex(index + 1);
      else {
        const missing = next.findIndex(item => item < 0);
        if (missing === -1) { setEditing(false); setAnalysis(true); }
        else setIndex(missing);
      }
      lock.current = false;
      setTransitioning(false);
    }, 190);
  }

  async function openRecoveredReport() {
    if (recoveryBusy) return;
    setRecoveryBusy(true);
    try {
      const restored = await receive(await fetch(legacyEndpoint, {
        method: "POST", cache: "no-store", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      }), product);
      if (restored) setReport(restored);
      else setRecoveryAccess(false);
    } catch { setRecoveryAccess(false); }
    finally { setRecoveryBusy(false); }
  }

  async function checkout() {
    if (checkoutBusy || lock.current || !result) return;
    lock.current = true;
    setCheckoutBusy(true);
    setCheckoutCancelled(false);
    setCheckoutUnavailable(false);
    try {
      if (npfLocalReview) {
        const response = await fetch(localEndpoint, {
          method: "POST", cache: "no-store", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ answers, consent: true }),
        });
        if (!response.ok) throw new Error("Local checkout unavailable");
        tracking.checkout(() => window.location.assign(data.path + "/dev-kassa"));
        return;
      }
      if (!accountCheckout()) throw new Error("Verified checkout unavailable");
    } catch { setCheckoutUnavailable(true); setCheckoutBusy(false); }
    finally { lock.current = false; }
  }

  function restart() {
    tracking.restart();
    if (report && npfLocalReview) void fetch(localEndpoint, { method: "DELETE" }).catch(() => undefined);
    setReport(null);
    setAnswers(emptyAnswers());
    setEdition("preview-v1");
    setIndex(0);
    setAnalysis(false);
    setEditing(false);
    setReview("");
    setCheckoutUnavailable(false);
    if (review) history.replaceState(null, "", location.pathname);
    wantsFocus.current = true;
  }

  if (!hydrated) return <p className="mt-6" role="status">Laddar testet…</p>;
  if (report) return <div {...resultMarker}>
    <div className="mt-6 lg:relative lg:left-1/2 lg:w-[min(1120px,calc(100vw-4rem))] lg:-translate-x-1/2"><FullReport report={report} embedded /></div>
    <button type="button" className={button + " mt-5"} onClick={restart}>Gör om testet</button>
    {!npfLocalReview && <NewsletterAfterResult><PostPurchaseRecommendation sourceProduct={data.id} /></NewsletterAfterResult>}
  </div>;
  return <>
    {storageUnavailable && <p role="status" className={panel}>Webbläsaren kan inte spara svaren lokalt. Behåll sidan öppen om du vill fortsätta med samma svar.</p>}
    {historical && <div className={panel} role="status"><h2 className="text-xl font-semibold">Har du redan betalat?</h2>
      <p>Öppna din rapport via länken från köpet eller Mina sidor. Äldre betalningar utan länk kan återställas med hjälp av supporten och ditt kvitto.</p>
      <p><Link className="underline" href="/mina-sidor">Mina sidor</Link> · <a className="underline" href="mailto:support@relationsvarning.se">Kontakta supporten</a></p>
    </div>}
    {!result && <section data-flow="question" data-nosnippet className={panel} aria-labelledby="question-heading">
      <div className="flex flex-wrap justify-between gap-2 text-sm"><span>Fråga {index + 1} av {questions.length}</span><span>{answered} besvarade</span></div>
      <progress aria-label="Besvarade frågor" value={answered} max={questions.length} className="h-2 w-full accent-[#4263EB]" />
      <h2 id="question-heading" ref={heading} tabIndex={-1} className="text-2xl font-semibold outline-none">{questions[index].text}</h2>
      <div role="group" aria-labelledby="question-heading" className="grid gap-2">
        {answerLabels.map((label, value) => <button type="button" key={label} disabled={transitioning} aria-pressed={answers[index] === value}
          className="min-h-12 rounded-xl border border-[#B8C9DF] px-4 py-2 text-left aria-pressed:bg-[#DCE8F9]" onClick={() => selectAnswer(value)}>{label}</button>)}
      </div>
      <button className={button} type="button" disabled={index === 0 || transitioning} onClick={() => { wantsFocus.current = true; setIndex(index - 1); }}>Tillbaka</button>
      <p className="text-sm">Dina svar sparas lokalt i den här webbläsaren.</p>
    </section>}
    {result && analysis && <section className={panel} data-flow="analysis" aria-busy="true"><h2 className="text-2xl font-semibold">Vi sammanställer ditt svarsmönster</h2><p role="status">Läser de första fem delområdena…</p></section>}
    {result && !analysis && <div {...resultMarker}>
      {checkoutCancelled && <p className={panel} role="status">Betalningen avbröts. Dina svar finns kvar.</p>}
      {edition === "legacy" ? <NpfFreeSummary index={freeIndex} indicator={overallLevel(freeIndex)} resultRef={resultRef} heading={heading} /> : <NpfPreviewCard preview={npfPreview(product, answers)} resultRef={resultRef} heading={heading} />}
      {recoveryAccess && <button className={button + " mt-5"} type="button" disabled={recoveryBusy} onClick={openRecoveredReport}>Öppna din köpta rapport</button>}
      {!historical && <NpfProfileOffer product={product} offerRef={offerRef} checkout={checkout} pending={checkoutBusy} unavailable={checkoutUnavailable} />}
      <div className="mt-6 flex flex-wrap gap-3"><button type="button" className={button} onClick={() => { wantsFocus.current = true; setEditing(true); setIndex(0); }}>Granska mina svar</button>
        <button type="button" className={button} onClick={restart}>Börja om</button></div>
    </div>}
  </>;
}
