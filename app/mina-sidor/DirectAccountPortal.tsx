"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import ReportView from "./tester/ReportView";
import type { NpfPresentation } from "../npf-profil/presentation";
import { BookLibrary } from "../_components/OverthinkingBookActions";
import AudhdReport from "../audhd-test/test/ReportView";
import type { Report as AudhdResult } from "../audhd-test/test/model";
import type { AnswerDescription } from "../_lib/testAccounts/answerDescriptions";
import { directAuthClient, directLoginRedirect, directRequest, forgetPending, pendingPurchases, readLoginFragment, readGuestRestore, readGuestRecovery, restoreGuestPurchase, type PendingPurchase } from "../_lib/testAccounts/directClient";
import { readReportLink } from "../_lib/testAccounts/reportLink";
import ControlcenterLink from "./ControlcenterLink";

type Purchase = { id: string; product: string; purchased_at: string; expires_at: string | null };
type Entry = { product: string; title: string; result: unknown; presentation?: NpfPresentation; answers: AnswerDescription[]; expiresAt: string };
type Test = { product: string; title: string };
const card = "rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-7";
const button = "min-h-12 rounded-xl bg-[#27666A] px-5 py-3 font-semibold text-white disabled:opacity-50";
/** Test data and Auth requests go directly to Supabase. The book library uses its own purchase API. */
export default function DirectAccountPortal({ bookLibrary = false, bookReturn = false, bookIntent = false }: {
  bookLibrary?: boolean;
  bookReturn?: boolean;
  bookIntent?: boolean;
}) {
  const [email, setEmail] = useState(""), [userEmail, setUserEmail] = useState<string | null>(null);
  const [codeEmail, setCodeEmail] = useState<string | null>(null), [loginCode, setLoginCode] = useState("");
  const [userId, setUserId] = useState<string | null>(null), authUser = useRef<string | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [reportTarget, setReportTarget] = useState<PendingPurchase | null>(null);
  const [purchases, setPurchases] = useState<Purchase[]>([]), [pending, setPending] = useState<PendingPurchase[]>([]);
  const [entry, setEntry] = useState<Entry | null>(null), [selected, setSelected] = useState<PendingPurchase | null>(null);
  const [tests, setTests] = useState<Test[]>([]), [consentVersion, setConsentVersion] = useState("");
  const [consent, setConsent] = useState(false), [notice, setNotice] = useState(""), [busy, setBusy] = useState(false);
  const [loginToken, setLoginToken] = useState<string | null>(null), [ownedId, setOwnedId] = useState<string | null>(null);
  const [opening, setOpening] = useState(true);
  const [recoveryEnabled,setRecoveryEnabled]=useState(false),[recoveryEmail,setRecoveryEmail]=useState("");
  const [recoveryToken,setRecoveryToken]=useState<string|null>(null);
  const [controlcenterAdminId, setControlcenterAdminId] = useState<string | null>(null);
  const analysis = useRef<HTMLElement>(null), entryOwner = useRef<string | null>(null);
  const loginReturn = useRef<string | null>(null), loginInFlight = useRef(false), viewRevision = useRef(0);
  const fail = useCallback(() => setNotice("Det gick inte att genomföra åtgärden. Försök igen. Dina befintliga köp påverkas inte."), []);
  const refresh = useCallback(async () => {
    const owner = authUser.current;
    const value = await directRequest({ action: "list" }, { authenticated: true });
    if (owner && owner === authUser.current) setPurchases(value.purchases);
  }, []);
  const guest = useCallback(async (item: PendingPurchase, restoredSecret?: string) => {
    const revision = ++viewRevision.current;
    setBusy(true); setOpening(true); setNotice(""); setConsent(false);
    setEntry(null); setSelected(null); setOwnedId(null); entryOwner.current = null;
    try {
      const value = restoredSecret ? await restoreGuestPurchase({ ...item, secret: restoredSecret }) : await directRequest({ action: "guest", ...item }, { possession: true });
      if (revision === viewRevision.current) { setEntry(value); setSelected(item); setOwnedId(null); if (restoredSecret) setPending(pendingPurchases()); }
    }
    catch { if (revision === viewRevision.current) fail(); }
    finally { if (revision === viewRevision.current) { setBusy(false); setOpening(false); } }
  }, [fail]);
  useEffect(() => {
    let mounted = true;
    const captureReturn = () => {
      const hash = window.location.hash;
      const recovery=readGuestRecovery(hash);
      if(recovery){
        ++viewRevision.current;loginReturn.current=null;setLoginToken(null);setRecoveryToken(recovery);
        setReportTarget(null);
        setEntry(null);setSelected(null);setOwnedId(null);entryOwner.current=null;setOpening(false);setBusy(false);
        history.replaceState(null,"","/mina-sidor");return "recovery";
      }
      const restored = readGuestRestore(hash);
      if (restored) {
        setReportTarget(null);
        setRecoveryToken(null);
        loginReturn.current = null; setLoginToken(null); setCodeEmail(null); setLoginCode("");
        history.replaceState(null, "", "/mina-sidor");
        void guest({ id: restored.id, product: restored.product }, restored.secret);
        return "restore";
      }
      if (hash.startsWith("#attempt=")) {
        const returned = new URLSearchParams(hash.slice(1)).get("attempt");
        const candidate = pendingPurchases().find(item => item.id === returned);
        history.replaceState(null, "", "/mina-sidor");
        setReportTarget(null); setRecoveryToken(null);
        loginReturn.current = null; setLoginToken(null);
        if (candidate) void guest(candidate);
        else {
          ++viewRevision.current;
          setEntry(null); setSelected(null); setOwnedId(null); entryOwner.current = null;
          setBusy(false); setOpening(false); fail();
        }
        return "attempt";
      }
      if (hash.startsWith("#report?")) {
        ++viewRevision.current;
        const target = readReportLink(hash);
        loginReturn.current = null; setLoginToken(null); setRecoveryToken(null);
        setEntry(null); setSelected(null); setOwnedId(null); entryOwner.current = null;
        setNotice(""); setBusy(false); setOpening(Boolean(target)); setReportTarget(target);
        if (!target) { history.replaceState(null, "", "/mina-sidor"); fail(); }
        return "report";
      }
      const token = readLoginFragment(hash);
      if (!token) return;
      loginReturn.current = token;
      setRecoveryToken(null);
      ++viewRevision.current;
      setLoginToken(token); setOpening(false); setBusy(false); setNotice("");
      setCodeEmail(null); setLoginCode("");
      setEntry(null); setSelected(null); setOwnedId(null); entryOwner.current = null;
      history.replaceState(null, "", "/mina-sidor");
      return "login";
    };
    // Email apps/Safari may reuse this document and change only its fragment.
    // Keep the token in memory; merely opening/scanning the link never consumes it.
    const handled = captureReturn();
    window.addEventListener("hashchange", captureReturn);
    window.addEventListener("pageshow", captureReturn);
    const revision = viewRevision.current;
    queueMicrotask(() => {
      if (!mounted) return;
      setPending(pendingPurchases());
      if (!handled && revision === viewRevision.current) setOpening(false);
    });
    // Report links carry only identifiers. The other handled returns clear their fragments.
    if (!handled && window.location.hash) history.replaceState(null, "", "/mina-sidor");
    void directRequest({ action: "capabilities" }).then(value => { if (mounted) { setTests(value.tests); setConsentVersion(value.consentVersion); setRecoveryEnabled(value.guestRecovery===true); } }).catch(fail);
    const cleanupReturn = () => {
      mounted = false;
      window.removeEventListener("hashchange", captureReturn);
      window.removeEventListener("pageshow", captureReturn);
    };
    let auth;
    try { auth = directAuthClient(); }
    catch {
      queueMicrotask(() => {
        if (!mounted) return;
        setAuthReady(true);
        setNotice("Inloggningen kunde inte startas i webbläsaren. Öppna länken i din vanliga webbläsare och kontrollera att webbplatsdata tillåts.");
      });
      return cleanupReturn;
    }
    const { data: subscription } = auth.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      setUserEmail(session?.user.email ?? null);
      const next = session?.user.id ?? null;
      setUserId(next);
      if (authUser.current !== next) {
        setControlcenterAdminId(null);
        setPurchases([]);
        // Guest access is possession-verified and must survive initial Auth/login.
        // Account-owned results still disappear immediately on logout/account switch.
        if (entryOwner.current) { setEntry(null); setOwnedId(null); entryOwner.current = null; }
        authUser.current = next;
      }
      setAuthReady(true);
    });
    return () => { cleanupReturn(); subscription.subscription.unsubscribe(); };
  }, [guest, fail]);
  useEffect(() => {
    if (!reportTarget || !authReady || loginToken) return;
    const target = reportTarget;
    const revision = ++viewRevision.current;
    let active = true;
    const current = () => active && revision === viewRevision.current && userId === authUser.current;
    async function readReport() {
      if (!current()) return;
      setBusy(true); setOpening(true); setNotice(""); setConsent(false);
      setEntry(null); setSelected(null); setOwnedId(null); entryOwner.current = null;
      try {
        if (userId) {
          let owned: Entry | undefined;
          try { owned = await directRequest({ action: "open", ...target }, { authenticated: true }); }
          catch { /* The same purchase may still be a guest purchase. */ }
          if (!current()) return;
          if (owned?.product === target.product) {
            entryOwner.current = userId;
            setOwnedId(target.id); setEntry(owned);
            return;
          }
        }
        const value = await directRequest({ action: "guest", ...target }, { possession: true });
        if (!current()) return;
        if (value.product !== target.product) throw new Error("Report unavailable");
        setSelected(target); setEntry(value);
      } catch {
        if (current()) setNotice("Rapporten kunde inte öppnas. Logga in på kontot där du sparade den eller begär en ny engångslänk med mejladressen från köpet.");
      } finally {
        if (current()) { setBusy(false); setOpening(false); }
      }
    }
    queueMicrotask(() => void readReport());
    return () => { active = false; };
  }, [reportTarget, authReady, userId, loginToken]);
  useEffect(() => {
    if (!entry) return;
    analysis.current?.focus({ preventScroll: true });
    analysis.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }, [entry]);
  async function requestRecovery(){
    setBusy(true);setNotice("");
    try{await directRequest({action:"recovery-request",email:recoveryEmail.trim(),...(reportTarget ? {purchase:reportTarget} : {})});setNotice("Om mejladressen hör till ett giltigt, osparat köp skickas en personlig återställningslänk. Kontrollera även skräpposten. Vänta minst en minut innan du försöker igen.");}
    catch{fail();}finally{setBusy(false);}
  }
  async function confirmRecovery(){
    if(!recoveryToken||busy)return;setBusy(true);setNotice("");
    const revision = ++viewRevision.current;
    try {
      const grant=await directRequest({action:"recovery-redeem",token:recoveryToken});
      if (revision !== viewRevision.current) return;
      setRecoveryToken(null);
      await guest({id:grant.id,product:grant.product},grant.secret);
    }
    catch{if (revision === viewRevision.current) setNotice("Länken har gått ut, har redan använts eller köpet kunde inte verifieras. Begär en ny länk. Analysens ursprungliga giltighetstid förlängs inte.");}
    finally{if (revision === viewRevision.current) setBusy(false);}
  }
  useEffect(() => { if (userId) void refresh().catch(fail); }, [userId, refresh, fail]);
  useEffect(() => {
    if (!userId) return;
    const controller = new AbortController();
    async function checkAccess() {
      const { data: { session } } = await directAuthClient().auth.getSession();
      if (session?.user.id !== userId || controller.signal.aborted) return;
      const response = await fetch("/api/kontrollcenter/access", {
        cache: "no-store",
        redirect: "error",
        referrerPolicy: "no-referrer",
        headers: { Authorization: `Bearer ${session.access_token}` },
        signal: controller.signal,
      });
      if (response.status === 204 && !controller.signal.aborted && authUser.current === userId) {
        setControlcenterAdminId(userId);
      }
    }
    void checkAccess().catch(() => { /* Keep the link hidden if authorization cannot be checked. */ });
    return () => controller.abort();
  }, [userId]);
  async function login() {
    setBusy(true); setNotice("");
    try {
      const address = email.trim();
      const { error } = await directAuthClient().auth.signInWithOtp({ email: address, options: { shouldCreateUser: true, emailRedirectTo: directLoginRedirect(window.location.origin) } });
      if (error) throw error;
      setCodeEmail(address); setLoginCode("");
      setNotice("Kontrollera din mejl och skriv in engångskoden här i samma flik. Då finns ditt köp kvar även i privat Safari. Mejllänken fungerar också som alternativ.");
    } catch { fail(); } finally { setBusy(false); }
  }
  async function confirmLogin(method: "link" | "code" = "link") {
    if (loginInFlight.current || (method === "link" ? !loginToken : !codeEmail || !/^[0-9]{6,10}$/.test(loginCode))) return;
    loginInFlight.current = true;
    setBusy(true); setNotice("");
    try {
      const { data, error } = await directAuthClient().auth.verifyOtp(method === "link"
        ? { token_hash: loginToken!, type: "email" }
        : { email: codeEmail!, token: loginCode, type: "email" });
      if (method === "link" && loginReturn.current !== loginToken) return;
      if (error) {
        if (error.code === "otp_expired") {
          if (method === "link") {
            loginReturn.current = null; setLoginToken(null);
            setNotice("Inloggningslänken har gått ut eller har redan använts. Begär en ny länk nedan.");
          } else {
            setLoginCode("");
            setNotice("Koden är felaktig, har gått ut eller har redan använts. Kontrollera koden eller begär en ny.");
          }
          return;
        }
        throw error;
      }
      if (!data.session || !data.user) throw new Error("Session unavailable");
      loginReturn.current = null;
      setCodeEmail(null); setLoginCode("");
      setLoginToken(null);
      setNotice(bookIntent ? "Du är inloggad. Dina köpta böcker visas i Mitt bibliotek." : "Du är inloggad. Välj en analys och bekräfta om du vill spara den på kontot.");
    } catch { fail(); } finally { loginInFlight.current = false; setBusy(false); }
  }
  async function logout() {
    setBusy(true);
    try { const { error } = await directAuthClient().auth.signOut(); if (error) throw error; setNotice("Du är utloggad. Dina kontosparade tester finns kvar när du loggar in igen."); }
    catch { fail(); } finally { setBusy(false); }
  }
  async function save() {
    const owner = authUser.current;
    if (!selected || !consent || !consentVersion || !owner) return;
    setBusy(true);
    try {
      await directRequest({ action: "save", ...selected, consent: consentVersion }, { authenticated: true, possession: true });
      if (owner !== authUser.current) return;
      entryOwner.current = owner;
      forgetPending(selected.id); setPending(pendingPurchases()); setOwnedId(selected.id); setSelected(null);
      await refresh(); setNotice("Analysen och alla dina testsvar är sparade på ditt konto. Du kan logga ut och öppna dem igen senare.");
    } catch { fail(); } finally { setBusy(false); }
  }
  function clearReportTarget() {
    setReportTarget(null);
    if (window.location.hash.startsWith("#report?")) history.replaceState(null, "", "/mina-sidor");
  }
  async function open(purchase: Purchase) {
    clearReportTarget();
    const revision = ++viewRevision.current;
    setBusy(true); setOpening(true); setNotice(""); setSelected(null); setEntry(null); setOwnedId(null); entryOwner.current = null;
    const owner = authUser.current;
    try {
      const value = await directRequest({ action: "open", id: purchase.id, product: purchase.product }, { authenticated: true });
      if (revision === viewRevision.current && owner && owner === authUser.current) { entryOwner.current = owner; setEntry(value); setOwnedId(purchase.id); }
    }
    catch { if (revision === viewRevision.current) fail(); }
    finally { if (revision === viewRevision.current) { setBusy(false); setOpening(false); } }
  }
  async function remove() {
    if (!ownedId || !entry || !window.confirm("Radera de sparade svaren och analysen? Köphistoriken finns kvar. Det går inte att ångra.")) return;
    setBusy(true);
    try { await directRequest({ action: "delete", id: ownedId, product: entry.product }, { authenticated: true }); setEntry(null); setOwnedId(null); await refresh(); setNotice("De sparade svaren och analysen har raderats."); }
    catch { fail(); } finally { setBusy(false); }
  }
  const title = (product: string) => tests.find(test => test.product === product)?.title ?? "Köpt test";
  if (opening && !entry) return <main className="mx-auto min-h-screen max-w-5xl px-4 py-10 sm:px-7"><p role="status">Hämtar ditt resultat och kontrollerar åtkomsten…</p></main>;
  return <main className="mx-auto min-h-screen max-w-5xl space-y-7 px-4 py-10 sm:px-7">
    {entry && <section ref={analysis} tabIndex={-1} data-paid-analysis className="scroll-mt-4 space-y-6 outline-none" aria-label="Din köpta analys">
      {selected && <p role="status" className="text-lg font-semibold text-[#27666A]">Betalningen lyckades! Här är din personliga analys.</p>}
      <h1 className="text-3xl font-semibold">{entry.title} – din fullständiga analys</h1>
      {entry.product === "audhd_test" ? <AudhdReport report={entry.result as AudhdResult} onRestart={() => window.location.assign("/audhd-test/test")} /> : <ReportView product={entry.product} result={entry.result} presentation={entry.presentation} />}
      <details className={card}><summary className="cursor-pointer text-xl font-semibold">Alla dina testsvar ({entry.answers.length})</summary><ol className="mt-5 space-y-5">{entry.answers.map((answer, index) => <li key={index}><p className="font-semibold">{index + 1}. {answer.question}</p>{answer.visual && <div className="my-2 grid max-w-xs gap-2" style={{ gridTemplateColumns: "repeat(" + answer.visual.size + ", 1fr)" }}>{answer.visual.cells.map((cell, cellIndex) => <span className="rounded border p-3 text-center" key={cellIndex}>{cell}</span>)}</div>}<p className="mt-1">Ditt svar: {answer.answer}</p></li>)}</ol></details>
      <p className="text-sm text-neutral-600">Tillgänglig till {new Date(entry.expiresAt).toLocaleDateString("sv-SE")}. Kontosparade svar och analys kan raderas tidigare.</p>
      {selected && <section className={card}><h2 className="text-xl font-semibold">Spara frivilligt på ditt konto</h2><label className="my-4 flex items-start gap-3"><input type="checkbox" className="mt-1 size-5" checked={consent} onChange={event => setConsent(event.target.checked)} /><span>Jag vill spara mina testsvar och min analys på mitt konto och samtycker uttryckligen till lagringen, även när uppgifterna rör min hälsa. Lagringen är frivillig, gäller högst tolv månader och jag kan radera uppgifterna tidigare. <a className="underline" href="/integritet" target="_blank" rel="noreferrer">Läs integritetsinformationen</a>.</span></label>{userEmail ? <button className={button} disabled={busy || !consent} onClick={() => void save()}>Spara svar och analys på kontot</button> : <p>Logga in nedan för att spara. Du kan läsa ditt betalda resultat utan konto.</p>}</section>}
      {ownedId && <button className="min-h-11 text-red-800 underline" disabled={busy} onClick={() => void remove()}>Radera mina sparade svar och min analys</button>}
    </section>}
    {!entry && <header><p className="text-sm uppercase tracking-widest text-[#27666A]">Relationsvarning</p><h1 className="mt-3 text-4xl font-semibold">Mina sidor</h1><p className="mt-3 text-neutral-600">Dina köpta tester, svar och personliga analyser. Ingen prenumeration behövs.</p></header>}
    {notice && <p className={card} role="status">{notice}</p>}
    {recoveryToken && <section className={card}><h2 className="text-xl font-semibold">Återöppna din köpta analys</h2><p className="my-4">Konto krävs inte. Tryck för att använda engångslänken.</p><button className={button} disabled={busy} onClick={()=>void confirmRecovery()}>Öppna min analys</button></section>}
    {recoveryEnabled && !entry && <form className={card} onSubmit={event=>{event.preventDefault();void requestRecovery();}}><h2 className="text-xl font-semibold">Hitta din köpta analys</h2><p className="mt-3">Ange mejladressen från betalningen. Du behöver inget konto eller din gamla webbläsarflik. Återställning gäller inom analysens ursprungliga sjudagarsperiod.</p><label className="my-4 block">Köpmejl<input type="email" required autoComplete="email" value={recoveryEmail} onChange={event=>setRecoveryEmail(event.target.value)} className="mt-2 block min-h-12 w-full rounded-xl border p-3"/></label><button className={button} disabled={busy}>Skicka återställningslänk</button></form>}
    {loginToken && <section className={card}><h2 className="text-xl font-semibold">Bekräfta din inloggning</h2><p className="my-4">Tryck här för att använda din personliga inloggningslänk.</p><button className={button} disabled={busy} onClick={() => void confirmLogin()}>Logga in</button></section>}
    {userEmail ? <section className={card}><div className="flex flex-wrap items-center justify-between gap-4">
      <div><p>Inloggad som {userEmail}</p><button className="mt-3 underline" disabled={busy} onClick={() => void logout()}>Logga ut</button></div>
      {userId && controlcenterAdminId === userId && <ControlcenterLink />}
    </div></section>
      : !loginToken && (codeEmail ? <form className={card} onSubmit={event => { event.preventDefault(); void confirmLogin("code"); }}><h2 className="text-xl font-semibold">Skriv in koden från mejlet</h2><p className="mt-3">Stanna i den här fliken för att behålla åtkomsten till ditt köp.</p><label className="my-4 block">Engångskod<input type="text" inputMode="numeric" autoComplete="one-time-code" required pattern="[0-9]{6,10}" maxLength={14} value={loginCode} onChange={event => setLoginCode(event.target.value.replace(/\D/g, "").slice(0, 10))} className="mt-2 block min-h-12 w-full rounded-xl border p-3 text-xl tracking-widest" /></label><button className={button} disabled={busy || !/^[0-9]{6,10}$/.test(loginCode)}>Logga in med koden</button><button type="button" className="mt-4 block min-h-11 underline" disabled={busy} onClick={() => { setCodeEmail(null); setLoginCode(""); setNotice(""); }}>Ändra mejladress eller begär ny kod</button></form>
        : <form className={card} onSubmit={event => { event.preventDefault(); void login(); }}><h2 className="text-xl font-semibold">Logga in med mejl</h2><p className="mt-3">{bookIntent ? "Ange mejladressen du använde vid köpet och bekräfta den med engångskoden." : "Få en engångskod och skriv in den här. Du behöver inget lösenord."}</p><label className="my-4 block">Mejladress<input type="email" required autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} className="mt-2 block min-h-12 w-full rounded-xl border p-3" /></label><button className={button} disabled={busy}>Skicka inloggningskod</button></form>)}
    {pending.length > 0 && <section className={card}><h2 className="text-xl font-semibold">Köp i den här webbläsaren</h2><p className="my-3">Öppna ditt betalda resultat. Välj sedan om du vill spara det på kontot. Gäståtkomsten gäller i högst sju dagar.</p><ul className="space-y-3">{pending.map(item => <li key={item.id}><button className="min-h-11 underline" disabled={busy} onClick={() => { clearReportTarget(); void guest(item); }}>Öppna {title(item.product)}</button></li>)}</ul></section>}
    {bookLibrary && userId && <section id="bibliotek" aria-label="Mitt bibliotek" className={card}>
      <h2 className="mb-4 text-xl font-semibold">Mitt bibliotek</h2>
      <BookLibrary key={userId} direct returning={bookReturn} />
    </section>}
    {userEmail && <section className={card}><h2 className="text-xl font-semibold">Sparat på ditt konto</h2>{purchases.length === 0 ? <p className="mt-3">Du har inga kontosparade tester ännu.</p> : <ul className="mt-4 space-y-4">{purchases.map(item => <li key={item.id} className="flex flex-wrap items-center justify-between gap-3"><span>{title(item.product)} · {new Date(item.purchased_at).toLocaleDateString("sv-SE")}</span>{item.expires_at ? <button className="min-h-11 underline" disabled={busy} onClick={() => void open(item)}>Öppna svar och analys</button> : <span>Analysen är raderad eller har löpt ut</span>}</li>)}</ul>}</section>}
  </main>;
}
