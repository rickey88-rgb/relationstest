"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { marketText, type Market } from "../_content/market";
import { automaticStatisticsPrompt, firstPartyEnabled } from "./firstParty";
import {
  clearLegacyStatistics, CONSENT_EVENT, CONSENT_KEY, pageView, PRODUCT_CONSENT_KEY,
  productStatisticsPreference, setConsent, setProductStatisticsConsent, SETTINGS_EVENT, statisticsPreference,
} from "./analytics";
import { clearProductMetricMemory } from "./testEvents";

const button = "min-h-11 rounded-lg border border-neutral-300 px-3 py-2 text-xs font-semibold hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2";

export default function Analytics({ market = "sv" }: { market?: Market }) {
  const pathname = usePathname();
  const [undecided, setUndecided] = useState(false);
  const [settings, setSettings] = useState(false);
  const [site, setSite] = useState(false);
  const [products, setProducts] = useState(false);

  useEffect(() => {
    if (!firstPartyEnabled) return;
    const update = () => {
      const siteChoice = statisticsPreference();
      const productChoice = productStatisticsPreference();
      setUndecided(siteChoice === "unknown" || productChoice === "unknown");
      setSite(siteChoice === "granted");
      setProducts(productChoice === "granted");
      if (productChoice !== "granted") clearProductMetricMemory();
    };
    const show = () => { update(); setSettings(true); };
    const storage = (event: StorageEvent) => {
      if (!event.key || event.key === CONSENT_KEY || event.key === PRODUCT_CONSENT_KEY) {
        window.dispatchEvent(new Event(CONSENT_EVENT));
      }
    };
    clearLegacyStatistics();
    update();
    window.addEventListener(CONSENT_EVENT, update);
    window.addEventListener(SETTINGS_EVENT, show);
    window.addEventListener("storage", storage);
    return () => {
      window.removeEventListener(CONSENT_EVENT, update);
      window.removeEventListener(SETTINGS_EVENT, show);
      window.removeEventListener("storage", storage);
    };
  }, []);

  useEffect(() => {
    if (!firstPartyEnabled || !pathname) return;
    const observe = () => { if (document.visibilityState === "visible") pageView(pathname); };
    observe();
    document.addEventListener("visibilitychange", observe);
    window.addEventListener(CONSENT_EVENT, observe);
    return () => {
      document.removeEventListener("visibilitychange", observe);
      window.removeEventListener(CONSENT_EVENT, observe);
    };
  }, [pathname]);

  function save(siteAllowed: boolean, productsAllowed: boolean) {
    setProductStatisticsConsent(productsAllowed ? "granted" : "denied", false);
    setConsent(siteAllowed ? "granted" : "denied");
    setSettings(false);
  }

  if (!(settings || (undecided && automaticStatisticsPrompt(pathname)))) return null;
  return <aside aria-labelledby="statistics-title" className="fixed inset-x-2 bottom-2 z-50 mx-auto max-h-[85dvh] max-w-[410px] overflow-y-auto rounded-xl border border-neutral-300 bg-white p-3 text-neutral-900 shadow-lg">
    <h2 id="statistics-title" className="text-sm font-semibold">{marketText(market, "Valfri statistik", "Valgfri statistikk")}</h2>
    <p className="mt-1 text-xs leading-5">{marketText(market, "Välj själv vad vi får räkna. Valen påverkar inte test, köp eller rapporter. Du kan ändra dem i sidfoten.", "Du velger selv hva vi får telle. Valgene påvirker ikke tester, kjøp eller rapporter. Du kan endre dem nederst på siden.")}</p>
    <label className="mt-2 flex cursor-pointer items-start gap-2 rounded-lg border border-neutral-200 p-2 text-xs leading-5">
      <input type="checkbox" checked={site} onChange={event => setSite(event.target.checked)} className="mt-1 size-4 shrink-0 accent-neutral-900"/>
      <span><strong>{marketText(market, "Besöksstatistik", "Besøksstatistikk")}</strong><br />{marketText(market, "Jag samtycker till att ni räknar sidvisningar, flikbesök, landningskategorier och breda trafikkällor.", "Jeg samtykker til at dere teller sidevisninger, fanebesøk, landingskategorier og brede trafikkilder.")}</span>
    </label>
    <label className="mt-2 flex cursor-pointer items-start gap-2 rounded-lg border border-neutral-200 p-2 text-xs leading-5">
      <input type="checkbox" checked={products} onChange={event => setProducts(event.target.checked)} className="mt-1 size-4 shrink-0 accent-neutral-900"/>
      <span><strong>{marketText(market, "Teststatistik för vuxna", "Teststatistikk for voksne")}</strong><br />{marketText(market, "Jag är minst 18 år och samtycker uttryckligen till att ni räknar steg per testprodukt. Val av test kan ge en antydan om hälsa. Svar och resultat ingår inte.", "Jeg er minst 18 år og samtykker uttrykkelig til at dere teller steg per testprodukt. Valg av test kan si noe om helse. Svar og resultater inngår ikke.")}</span>
    </label>
    <div className="mt-2 flex flex-wrap items-center gap-2">
      <button type="button" className={button} onClick={() => save(site, products)}>{marketText(market, "Spara val", "Lagre valg")}</button>
      <button type="button" className={button} onClick={() => save(false, false)}>{marketText(market, "Avstå från all statistik", "Avslå all statistikk")}</button>
      {settings && <button type="button" className="min-h-11 px-2 text-xs underline underline-offset-4" onClick={() => setSettings(false)}>{marketText(market, "Stäng", "Lukk")}</button>}
    </div>
    <Link href={market === "no" ? "/no/personvern#statistikk" : "/integritet#statistik"} className="mt-1 inline-flex min-h-8 items-center text-xs underline underline-offset-4">{marketText(market, "Så behandlas uppgifterna", "Slik behandles opplysningene")}</Link>
  </aside>;
}

export function AnalyticsSettings({ market = "sv" }: { market?: Market }) {
  if (!firstPartyEnabled) return null;
  return <button type="button" onClick={() => window.dispatchEvent(new Event(SETTINGS_EVENT))} className="inline-flex min-h-11 items-center rounded-sm underline decoration-neutral-300 underline-offset-4 hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-900">{marketText(market, "Statistikinställningar", "Statistikkinnstillinger")}</button>;
}
