"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { marketText, type Market } from "../_content/market";
import { firstPartyEnabled, firstPartyPage } from "./firstParty";
import { clearLegacyStatistics, CONSENT_EVENT, CONSENT_KEY, initializeAnalytics, pageView, privateAnalyticsPath, scopedGa4Tag, setConsent, SETTINGS_EVENT, statisticsPreference, type Consent } from "./analytics";

export default function Analytics({ market = "sv" }: { market?: Market }) {
  const pathname = usePathname();
  const privatePage = privateAnalyticsPath(pathname);
  const [choice,setChoice] = useState<Consent>("unknown");
  const [open,setOpen] = useState(false);
  const [settingsRequested, setSettingsRequested] = useState(false);
  const available = firstPartyEnabled || Boolean(scopedGa4Tag);
  const promptHere = firstPartyEnabled ? firstPartyPage(pathname) : Boolean(scopedGa4Tag && !privatePage);
  useEffect(() => {
    const update = () => {
      const value = statisticsPreference();
      setChoice(value);
      if (value === "denied") void import("./testEvents").then(({ clearAttemptMemory }) => clearAttemptMemory());
    };
    const initialChoice = statisticsPreference();
    if (!scopedGa4Tag || initialChoice !== "granted") clearLegacyStatistics();
    update(); setOpen(initialChoice === "unknown");
    const show = () => { setSettingsRequested(true); setOpen(true); };
    const storage = (event: StorageEvent) => { if (event.key === CONSENT_KEY && (event.newValue === "granted" || event.newValue === "denied")) setConsent(event.newValue); };
    window.addEventListener(CONSENT_EVENT,update); window.addEventListener(SETTINGS_EVENT,show); window.addEventListener("storage",storage);
    return () => { window.removeEventListener(CONSENT_EVENT,update); window.removeEventListener(SETTINGS_EVENT,show); window.removeEventListener("storage",storage); };
  },[]);
  useEffect(() => { initializeAnalytics(); if (choice === "granted") pageView(pathname); },[choice,pathname]);
  function close() { setOpen(false); setSettingsRequested(false); }
  function choose(value: "granted" | "denied") { setConsent(value); close(); }
  return <>
    {scopedGa4Tag && choice === "granted" && !privatePage && <Script id="relationsvarning-ga4" src={`https://www.googletagmanager.com/gtag/js?id=${scopedGa4Tag}`} strategy="afterInteractive" />}
    {open && (settingsRequested || promptHere) && <aside aria-label={marketText(market, "Statistikinställningar", "Statistikkinnstillinger")} className="fixed inset-x-2 bottom-2 z-50 mx-auto max-w-[340px] rounded-xl border border-neutral-300 bg-white p-3 text-neutral-900 shadow-lg">
      <h2 className="text-sm font-semibold">{marketText(market, "Valfri besöksstatistik", "Valgfri besøksstatistikk")}</h2>
      <p className="mt-1 text-xs leading-5">{firstPartyEnabled
        ? marketText(market, "Med ditt samtycke räknar vi flikbesök, trafikkällor och steg i test- och köpflöden i vår egen statistik. En tillfällig kod räknar ihop stegen under ett test. Du kan återkalla valet när som helst.", "Med ditt samtykke teller vi fanebesøk, trafikkilder og steg i test- og kjøpsflyten i vår egen statistikk. En midlertidig kode teller stegene i en test. Du kan trekke tilbake valget når som helst.")
        : scopedGa4Tag
          ? marketText(market, "Med ditt godkännande använder vi Google Analytics för sidvisningar på startsidan och boköversikten. Du kan ändra valet när som helst.", "Med ditt samtykke bruker vi Google Analytics for sidevisninger på forsiden og bokoversikten. Du kan endre valget når som helst.")
          : marketText(market, "Besöksstatistiken är pausad. Här kan du rensa ett tidigare val.", "Besøksstatistikken er satt på pause. Her kan du fjerne et tidligere valg.")}</p>
      <div className="mt-2 flex flex-wrap gap-2">{available && <button type="button" onClick={() => choose("granted")} className="min-h-11 rounded-lg border border-neutral-300 px-3 py-2 text-xs font-semibold hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2">{marketText(market, "Godkänn", "Godta")}</button>}<button type="button" onClick={() => choose("denied")} className="min-h-11 rounded-lg border border-neutral-300 px-3 py-2 text-xs font-semibold hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2">{marketText(market, "Avvisa", "Avslå")}</button>{(choice !== "unknown" || settingsRequested) && <button type="button" onClick={close} className="min-h-11 px-2 py-2 text-xs underline underline-offset-4">{marketText(market, "Stäng", "Lukk")}</button>}</div>
    </aside>}
  </>;
}
export function AnalyticsSettings({ market = "sv" }: { market?: Market }) {
  return <button type="button" onClick={() => window.dispatchEvent(new Event(SETTINGS_EVENT))} className="inline-flex min-h-11 items-center rounded-sm underline decoration-neutral-300 underline-offset-4 hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-900">{marketText(market, "Statistikinställningar", "Statistikkinnstillinger")}</button>;
}
