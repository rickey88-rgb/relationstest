"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import { PLAYBOOK as book, consentVersion, deliveryConsent, playbookTerms } from "../_lib/adhdPlaybook";
import { directAuthClient } from "../_lib/testAccounts/directClient";
import { bookCheckoutEvent, playbookBuyEvent } from "../_analytics/testEvents";
import { statisticsPreference, productStatisticsPreference } from "../_analytics/analytics";
import { siteTraffic } from "../_analytics/firstParty";
import s from "./page.module.css";

function buy() {
  playbookBuyEvent();
  document.querySelector<HTMLDialogElement>("#playbook-checkout")?.showModal();
}

export function Buy({ primary = false }) {
  return <div className={s.buy}>
    <p><strong>199 kr</strong> Engångsköp · Ingen moms</p>
    <button id={primary ? "primary-buy" : undefined} type="button" aria-haspopup="dialog" onClick={buy}>
      Skaffa din ADHD PLAYBOOK <span aria-hidden="true">→</span>
    </button>
    <small>Digital bok · Direkt tillgång · Ingen prenumeration</small>
  </div>;
}

export function Sticky() {
  const [shown, show] = useState(false);
  useEffect(() => {
    const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>("." + s.buy + " button"));
    const visible = new Set<Element>();
    let past = false;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.target.id === "primary-buy") past = entry.boundingClientRect.bottom <= 0;
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      show(past && !visible.size);
    });
    buttons.forEach(el => observer.observe(el));
    const footer = document.querySelector("footer");
    if (footer) observer.observe(footer);
    return () => observer.disconnect();
  }, []);
  return <div className={s.sticky} hidden={!shown}>
    <span>ADHD PLAYBOOK</span><button type="button" aria-haspopup="dialog" onClick={buy}>Köp · 199 kr →</button>
  </div>;
}

function traffic() {
  if (statisticsPreference() !== "granted" || productStatisticsPreference() !== "granted") return;
  const url = new URL(location.href);
  if (url.searchParams.get("utm_source")?.toLowerCase() !== "tiktok") return;
  const { channel, campaign } = siteTraffic(url, "");
  if (channel === "tiktok_organic" || channel === "tiktok_promote") return { channel, campaign };
  if (channel === "social" && url.searchParams.get("utm_medium") === "paid_social") return { channel: "tiktok_paid", campaign };
}

async function checkoutHeaders(limited: boolean): Promise<Record<string, string>> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (limited) {
    try {
      const { data } = await directAuthClient().auth.getSession();
      if (data.session?.access_token) headers.Authorization = "Bearer " + data.session.access_token;
    } catch { /* The cookie-backed account portal can also authenticate. */ }
  }
  return headers;
}

export function Checkout({ available, seller, preview, limited }: { preview: boolean; available: boolean; seller: string | null; limited: boolean }) {
  const [pilotAccess, setPilotAccess] = useState(false);
  const canBuy = available || pilotAccess;
  useEffect(() => {
    if (!limited) return;
    let active = true;
    const check = async () => {
      try {
        const response = await fetch(book.api + "?access=1", { headers: await checkoutHeaders(true), cache: "no-store" });
        const result = await response.json();
        if (active) setPilotAccess(response.ok && result.available === true);
      } catch { if (active) setPilotAccess(false); }
    };
    void check();
    window.addEventListener("pageshow", check);
    return () => { active = false; window.removeEventListener("pageshow", check); };
  }, [limited]);
  const dialog = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [cancelled, setCancelled] = useState(false);
  const [trackable, setTrackable] = useState(false);
  useEffect(() => {
    setCancelled(new URL(location.href).searchParams.get("avbrutet") === "1");
    const reset = () => { setBusy(false); setTrackable(!!traffic()); };
    reset();
    window.addEventListener("pageshow", reset);
    window.addEventListener("rv:analytics-consent", reset);
    return () => {
      window.removeEventListener("pageshow", reset);
      window.removeEventListener("rv:analytics-consent", reset);
    };
  }, []);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (!canBuy || busy || !form.has("accept")) return;
    setBusy(true);
    setError(false);
    try {
      const source = form.has("tracking") ? traffic() : undefined;
      const response = await fetch(book.api, {
        method: "POST", headers: await checkoutHeaders(limited),
        body: JSON.stringify({ consent: consentVersion, tracking: !!source, ...source }),
      });
      if (!response.ok) throw new Error();
      const result = await response.json();
      if (result.kind === "guest_return") return location.assign(book.path + "/tack");
      if (result.kind !== "checkout" || new URL(result.url).origin !== "https://checkout.stripe.com") throw new Error();
      bookCheckoutEvent(book.product);
      location.assign(result.url);
    } catch { setBusy(false); setError(true); }
  }
  return <>
    {cancelled && <div role="status" className={s.notice}>Kassan stängdes. Du kan försöka igen. <a href="/adhd-playbook/tack">Redan betalat? Kontrollera köpet</a>
      <button type="button" onClick={() => setCancelled(false)} aria-label="Stäng meddelande">×</button></div>}
    <dialog ref={dialog} id="playbook-checkout" className={s.dialog} aria-labelledby="order-name"
      onClose={() => { setError(false); dialog.current?.querySelector("form")?.reset(); }}>
      <button className={s.close} type="button" onClick={() => dialog.current?.close()} aria-label="Stäng kassan">×</button>
      <h2 id="order-name">ADHD PLAYBOOK</h2>
      <p>Interaktiv PDF · Svenska · 100 sidor</p>
      <p><strong>199 kr</strong> Engångsköp. Ingen moms tas ut.</p>
      {!canBuy && <p className={s.info}>{preview ? "Kassan är stängd i den här förhandsvisningen." : "Kassan är tillfälligt stängd."} Du kan granska villkoren och bläddra i provsidorna. {limited && <>Har du åtkomst till provköpet? <a href="/mina-sidor">Logga in på Mina sidor</a> och gå tillbaka hit i samma flik.</>}</p>}
      <details><summary>Köpvillkor och ångerrätt</summary>
        {seller && <p>{seller}</p>}
        {playbookTerms.map(line => <p key={line}>{line}</p>)}
      </details>
      <form onSubmit={submit}>
        <label><input type="checkbox" name="accept" required />{deliveryConsent}</label>
        {trackable && <label><input type="checkbox" name="tracking" />Jag tillåter att TikTok som källa och eventuell kampanj sparas på min betalning hos Stripe för uppföljning. Frivilligt.</label>}
        {error && <p role="alert">Kassan kunde inte öppnas. Försök igen eller kontakta <a href="mailto:support@relationsvarning.se">support@relationsvarning.se</a>.</p>}
        <button className={s.pay} disabled={!canBuy || busy}>{busy ? "Öppnar kassan…" : "Till Stripe · 199 kr →"}</button>
      </form>
      <p className={s.note}>Du slutför köpet hos Stripe. Länken till boken skickas till mejladressen du anger där.</p>
    </dialog>
  </>;
}

const samples = [
  [4, "Verktygskartan", "Välj en situation du känner igen. I den fullständiga PDF:en tar varje färgad cirkel dig direkt till en övning."],
  [9, "ADHD-bingo", "Värmt samma kaffe tre gånger? Kryssa i det som känns bekant och välj en ruta du vill ändra på."],
  [23, "Dopaminmenyn", "Vad är roligt i en minut? Vad tar lite längre tid? Samla dina egna idéer tills du behöver dem."],
  [38, "Baklängesplanering", "Börja med när du ska vara framme. Räkna sedan bakåt genom marginaler, restid och tiden för att bli klar."],
  [51, "Brain dump", "Skriv ner allt som ropar på uppmärksamhet. Välj sedan vad du kan släppa för stunden."],
  [90, "Min personliga ADHD-manual", "Vad hjälper dig en trasslig dag? Skriv en kort bruksanvisning till dig själv och den du vill dela den med."],
] as const;

export function Reader() {
  const [index, select] = useState(0);
  const [zoom, setZoom] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const touch = useRef([0, 0]);
  const [n, title, copy] = samples[index];
  const turn = (step: number) => { setZoom(false); select(i => (i + step + samples.length) % samples.length); };
  const page = <Image unoptimized key={n} src={book.path + "/" + n + ".webp"} alt={title + ", sida " + n} width={1008} height={1400} />;
  const nav = <div className={s.nav}>
    <button type="button" aria-label="Föregående provsida" onClick={() => turn(-1)}>←</button>
    <span aria-live="polite">{index + 1} / 6 · Sida {n}</span>
    <button type="button" aria-label="Nästa provsida" onClick={() => turn(1)}>→</button>
  </div>;
  const swipe = {
    onTouchStart(e: React.TouchEvent) { touch.current = [e.touches[0].clientX, e.touches[0].clientY]; },
    onTouchEnd(e: React.TouchEvent) {
      const dx = e.changedTouches[0].clientX - touch.current[0];
      if (!zoom && Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(e.changedTouches[0].clientY - touch.current[1])) turn(dx < 0 ? 1 : -1);
    },
  };
  return <section className={s.reader} id="provsidor">
    <div className={s.spread}>
      <div>
        <span className={s.tag}>6 provsidor</span><h2>Ta en titt inuti.</h2>
        <div className={s.choices}>{samples.map(([num, name], i) => <button key={num} type="button" aria-pressed={i === index} onClick={() => select(i)}>{name}</button>)}</div>
        <div aria-live="polite"><h3>{title}</h3><p>{copy}</p></div>
        <p className={s.note}>Provsidorna visas som bilder. I boken kan du fylla i fälten.</p>
      </div>
      <div className={s.sample} {...swipe}>
        <button className={s.sheet} aria-haspopup="dialog" type="button" onClick={() => { setZoom(false); dialog.current?.showModal(); }}>{page}<span>Förstora ↗</span></button>
        {nav}
      </div>
    </div>
    <dialog className={s.viewer} ref={dialog} aria-label="Förstorad provsida"
      onClose={() => setZoom(false)} onKeyDown={e => { if (e.key === "ArrowRight") turn(1); if (e.key === "ArrowLeft") turn(-1); }}>
      <div><button onClick={() => setZoom(!zoom)}>{zoom ? "Visa hela" : "Zooma in +"}</button>
        <button onClick={() => dialog.current?.close()}>Stäng ×</button></div>
      <div className={zoom ? s.zoom : s.fit} {...swipe} key={n}>{page}</div>{nav}
    </dialog>
  </section>;
}

export function Withdrawal({ preview }: { preview: boolean }) {
  const [receipt, setReceipt] = useState("");
  const [status, setStatus] = useState<"idle" | "busy" | "error">("idle");
  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (preview || status === "busy") return;
    const fields = new FormData(event.currentTarget);
    setStatus("busy");
    try {
      const result = await fetch(book.api + "/angra", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: fields.get("name"), email: fields.get("email"), date: fields.get("date"), confirm: fields.has("receipt") }),
      });
      if (!result.ok) throw new Error();
      const { receipt: text } = await result.json();
      setReceipt(text);
      setStatus("idle");
      const link = document.createElement("a");
      link.download = "Mottagningsbevis-ADHD-Playbook.txt";
      link.href = "data:text/plain;charset=utf-8," + encodeURIComponent(text);
      link.click();
    } catch { setStatus("error"); }
  }
  return <details id="angra" className={s.withdraw}>
    <summary>Ångra avtal om ADHD PLAYBOOK</summary>
    {receipt ? <div role="status"><p style={{whiteSpace:"pre-line"}}>{receipt}</p>
      <a download="Mottagningsbevis-ADHD-Playbook.txt" href={"data:text/plain;charset=utf-8," + encodeURIComponent(receipt)}>Spara mottagningsbevis igen</a></div>
      : <form onSubmit={send}>
        <p>Här kan du skicka ett ångermeddelande, till exempel om leveransen uteblivit. När direktleverans med ditt medgivande har påbörjats och du fått din avtalsbekräftelse upphör normalt ångerrätten. Din reklamationsrätt finns kvar.</p>
        <label>Namn<input autoComplete="name" required maxLength={120} name="name" /></label>
        <label>Mejladress vid köpet<input autoComplete="email" type="email" required maxLength={254} name="email" /></label>
        <label>Köpdatum<input type="date" name="date" required /></label>
        <label><input type="checkbox" name="receipt" required /> Jag vill få mottagningsbeviset direkt som en nedladdningsbar textfil.</label>
        {preview && <p>Formuläret är stängt i förhandsvisningen.</p>}
        {status === "error" && <p role="alert">Meddelandet kunde inte bekräftas. Mejla <a href="mailto:support@relationsvarning.se">support@relationsvarning.se</a> direkt.</p>}
        <button className={s.pay} disabled={preview || status === "busy"}>{status === "busy" ? "Skickar…" : "Bekräfta att jag frånträder avtalet"}</button>
      </form>}
  </details>;
}
