"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { marketText, type Market } from "../_content/market";
import { automaticStatisticsPrompt, clearVisitActivity, firstPartyEnabled, landingProduct, updatePersonaSource } from "./firstParty";
import {
  clearLegacyStatistics, CONSENT_EVENT, CONSENT_KEY, pageView, PRODUCT_CONSENT_KEY,
  productStatisticsPreference, setConsent, setProductStatisticsConsent, SETTINGS_EVENT, statisticsPreference, type Consent,
} from "./analytics";
import { clearProductMetricMemory, recordProductLanding } from "./testEvents";
import { ga4NeutralPages, type Ga4NeutralMode } from "./ga4Neutral";
import { clearGa4NeutralSession, ga4ChoiceKey, ga4NeutralGranted, recordGa4NeutralPage, setGa4NeutralChoice } from "./ga4Neutral.client";
import { ga4WebChoice, ga4WebChoiceKeys, ga4WebEligible, ga4WebTrafficGranted, setGa4WebChoice, stopGa4Web, syncGa4Web } from "./ga4Web";

const button = "min-h-11 flex-1 rounded-lg border border-neutral-300 px-3 py-2 text-sm font-semibold hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2";

function Choice({ market, value, onChoice }: { market: Market; value: Consent; onChoice: (allow: boolean) => void }) {
  return <div className="mt-2 flex gap-2">
    <button type="button" className={button} aria-pressed={value === "granted"} onClick={() => onChoice(true)}>{marketText(market, "Ja tack", "Ja takk")}</button>
    <button type="button" className={button} aria-pressed={value === "denied"} onClick={() => onChoice(false)}>{marketText(market, "Nej tack", "Nei takk")}</button>
  </div>;
}

export default function Analytics({ market = "sv", externalMode }: { market?: Market; externalMode?: Ga4NeutralMode | "client" }) {
  const pathname = usePathname();
  const [site, setSite] = useState<Consent | null>(null);
  const [products, setProducts] = useState<Consent>("unknown");
  const [external, setExternal] = useState<Consent>("unknown");
  const [settings, setSettings] = useState(false);
  const landing = useRef({ path: "", recorded: false });

  useEffect(() => {
    if (!firstPartyEnabled) return;
    const update = () => {
      const siteChoice = statisticsPreference();
      setSite(siteChoice);
      if (siteChoice !== "granted") clearVisitActivity();
      const productChoice = productStatisticsPreference();
      setProducts(productChoice);
      if (productChoice !== "granted") {
        clearProductMetricMemory();
        updatePersonaSource("");
      }
      if (externalMode === "client") {
        const externalChoice = ga4WebChoice();
        if (siteChoice !== "granted" || !ga4WebTrafficGranted()) stopGa4Web();
        setExternal(externalChoice);
      } else if (externalMode) setExternal(ga4NeutralGranted(externalMode) ? "granted" : "denied");
    };
    const show = () => { update(); setSettings(true); };
    const storage = (event: StorageEvent) => {
      if (!event.key || event.key === CONSENT_KEY || event.key === PRODUCT_CONSENT_KEY
        || (externalMode === "client" ? ga4WebChoiceKeys.some(key => key === event.key)
          : externalMode && event.key === ga4ChoiceKey(externalMode))) {
        window.dispatchEvent(new Event(CONSENT_EVENT));
      }
    };
    clearLegacyStatistics();
    update();
    window.addEventListener(CONSENT_EVENT, update);
    window.addEventListener(SETTINGS_EVENT, show);
    window.addEventListener("storage", storage);
    window.addEventListener("pageshow", update);
    return () => {
      window.removeEventListener(CONSENT_EVENT, update);
      window.removeEventListener(SETTINGS_EVENT, show);
      window.removeEventListener("storage", storage);
      window.removeEventListener("pageshow", update);
    };
  }, [externalMode]);

  useEffect(() => {
    if (!firstPartyEnabled || !pathname) return;
    const product = landingProduct(pathname);
    if (landing.current.path !== pathname) {
      updatePersonaSource(pathname, landing.current.recorded && productStatisticsPreference() === "granted" ? landing.current.path : undefined);
      landing.current = { path: pathname, recorded: false };
    }
    const observe = () => {
      if (productStatisticsPreference() !== "granted") landing.current.recorded = false;
      if (document.visibilityState !== "visible") return;
      pageView(pathname);
      if (product && !landing.current.recorded) landing.current.recorded = recordProductLanding(product);
    };
    observe();
    document.addEventListener("visibilitychange", observe);
    window.addEventListener(CONSENT_EVENT, observe);
    return () => {
      document.removeEventListener("visibilitychange", observe);
      window.removeEventListener(CONSENT_EVENT, observe);
    };
  }, [pathname]);

  useEffect(() => {
    if (externalMode !== "client") return;
    const update = () => syncGa4Web(pathname);
    update();
    window.addEventListener("pageshow", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      window.removeEventListener("pageshow", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, [external, externalMode, pathname, site]);

  useEffect(() => {
    if (!externalMode || externalMode === "client") return;
    if (site !== "granted" || external !== "granted" || !Object.hasOwn(ga4NeutralPages, pathname)) {
      clearGa4NeutralSession(externalMode);
      return;
    }
    let timer: ReturnType<typeof setTimeout>;
    let recorded = false;
    const observe = () => {
      clearTimeout(timer);
      if (recorded || document.visibilityState !== "visible") return;
      timer = setTimeout(() => {
        if (document.visibilityState !== "visible" || statisticsPreference() !== "granted" || !ga4NeutralGranted(externalMode)) return;
        recorded = true;
        recordGa4NeutralPage(pathname, externalMode);
      }, 1000);
    };
    observe();
    document.addEventListener("visibilitychange", observe);
    return () => { clearTimeout(timer); document.removeEventListener("visibilitychange", observe); };
  }, [external, externalMode, pathname, site]);

  function chooseSite(allow: boolean) {
    if (externalMode === "client") {
      if (!allow) setGa4WebChoice(false);
    }
    else if (!allow && externalMode) setGa4NeutralChoice(false, externalMode);
    setConsent(allow ? "granted" : "denied");
  }

  const googlePrompt = !settings && externalMode === "client" && site === "granted"
    && external === "unknown" && ga4WebEligible(pathname);
  const showSite = settings || site === "unknown";
  if (!(settings || googlePrompt || (site === "unknown" && automaticStatisticsPrompt(pathname)))) return null;
  return <aside aria-labelledby="statistics-title" className="fixed inset-x-2 bottom-2 z-50 mx-auto max-h-[85dvh] max-w-[410px] overflow-y-auto rounded-xl border border-neutral-300 bg-white p-3 text-neutral-900 shadow-lg">
    <div className="flex items-center justify-between gap-2">
      <h2 id="statistics-title" className="text-sm font-semibold">{googlePrompt ? "Google Analytics" : marketText(market, "Valfri besöksstatistik", "Valgfri besøksstatistikk")}</h2>
      {settings && <button type="button" className="min-h-11 px-2 text-xs underline underline-offset-4" onClick={() => setSettings(false)}>{marketText(market, "Stäng", "Lukk")}</button>}
    </div>
    {showSite && <><p className="mt-1 text-xs leading-5">{marketText(market,
      "Får vi räkna sidvisningar, besök, breda trafikkällor och godkända kampanjkoder? Ändra ditt val under Statistikinställningar i sidfoten.",
      "Kan vi telle sidevisninger, besøk, brede trafikkilder og godkjente kampanjekoder? Endre valget under Statistikkinnstillinger nederst på siden.")}</p>
    <Choice market={market} value={site ?? "unknown"} onChoice={chooseSite} /></>}
    {settings && <section aria-labelledby="product-statistics-title" className="mt-3 border-t border-neutral-200 pt-2">
      <h3 id="product-statistics-title" className="text-sm font-semibold">{marketText(market, "Intern produktstatistik för vuxna", "Intern produktstatistikk for voksne")}</h3>
      <p className="mt-1 text-xs leading-5">{marketText(market,
        "Jag är minst 18 år och samtycker uttryckligen till att ni räknar steg för test och böcker. Produktval kan antyda hälsa. Svar, resultat och köpidentifierare ingår inte.",
        "Jeg er minst 18 år og samtykker uttrykkelig til at dere teller steg for tester og bøker. Produktvalg kan si noe om helse. Svar, resultater og kjøpsidentifikatorer inngår ikke.")}</p>
      <Choice market={market} value={products} onChoice={allow => setProductStatisticsConsent(allow ? "granted" : "denied")} />
    </section>}
    {externalMode && site === "granted" && (settings || googlePrompt) && <section aria-labelledby={settings ? "external-statistics-title" : "statistics-title"} className={settings ? "mt-3 border-t border-neutral-200 pt-2" : undefined}>
      {settings && <h3 id="external-statistics-title" className="text-sm font-semibold">Google Analytics</h3>}
      <p className="mt-1 text-xs leading-5">{externalMode === "client" ? marketText(market,
        "Får Google Analytics använda statistikcookies för besök, sidvisningar och trafikkällor på utvalda sidor? För logiktestet (IQ-testet) mäter vi även starter, slutföranden, visade rapporterbjudanden och kassastarter. Svar, resultat och kunduppgifter ingår inte. Ändra ditt val under Statistikinställningar.",
        "Kan Google Analytics bruke statistikkcookies for besøk, sidevisninger og trafikkilder på utvalgte sider? For logikktesten (IQ-testen) måler vi også start, fullføring, viste rapporttilbud og åpning av kassen. Svar, resultater og kundeopplysninger inngår ikke. Endre valget under Statistikkinnstillinger.") : marketText(market,
        "Google får sidvisningar för startsidan och boköversikten, en tillfällig sessionskod och en bred trafikkategori. Valet gäller endast dessa två sidor.",
        "Google får sidevisninger for startsiden og bokoversikten, en midlertidig øktkode og en bred trafikkategori. Valget gjelder bare disse to sidene.")}</p>
      <Choice market={market} value={external} onChoice={allow => {
        if (externalMode === "client") setGa4WebChoice(allow);
        else setGa4NeutralChoice(allow, externalMode);
        window.dispatchEvent(new Event(CONSENT_EVENT));
      }} />
    </section>}
    <Link href={market === "no" ? "/no/personvern#statistikk" : "/integritet#statistik"} className="mt-1 inline-flex min-h-8 items-center text-xs underline underline-offset-4">{marketText(market, "Så behandlas uppgifterna", "Slik behandles opplysningene")}</Link>
  </aside>;
}

export function AnalyticsSettings({ market = "sv" }: { market?: Market }) {
  if (!firstPartyEnabled) return null;
  return <button type="button" onClick={() => window.dispatchEvent(new Event(SETTINGS_EVENT))} className="inline-flex min-h-11 items-center rounded-sm underline decoration-neutral-300 underline-offset-4 hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-900">{marketText(market, "Statistikinställningar", "Statistikkinnstillinger")}</button>;
}
