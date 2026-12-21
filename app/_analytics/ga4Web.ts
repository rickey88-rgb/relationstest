import { GA_MEASUREMENT_ID } from "./config";
import { statisticsPreference, type Consent } from "./analytics";

const origin = "https://www.relationsvarning.se";
const choiceKey = "rv_ga4-web-v2";
const previousWebChoiceKey = "rv_ga4-web-v1";
const previousServerChoiceKey = "rv_ga4-neutral-v2";
const cookiePrefix = "rv_ga4";
const disableKey = `ga-disable-${GA_MEASUREMENT_ID}` as const;
const denied = { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" };
const permittedFragments = new Set(["", "#statistik", "#statistikk", "#bocker"]);
const iqLandingPath = "/iq-test";
const iqTestPath = "/iq-test/test";

// Exact pages only. A matching parent never opts in its descendants.
const publicPages: Readonly<Record<string, string>> = {
  "/": "Relationsvarning",
  "/bocker": "Böcker",
  "/du-tanker-sonder-dig-sjalv": "Du tänker sönder dig själv",
  [iqLandingPath]: "IQ-test",
  [iqTestPath]: "IQ-test – uppgifter",
  "/kontakt": "Kontakt",
  "/grona-flaggor-relation": "Gröna flaggor i en relation",
  "/sund-relation": "Sund relation",
  "/anknytning/trygg-anknytning": "Trygg anknytning",
  "/brak-i-relation": "Bråk i en relation",
  "/glider-isar": "Glida isär",
  "/integritet": "Integritetspolicy",
  "/juridisk-information": "Juridisk information",
  "/villkor": "Köpvillkor",
  "/no/personvern": "Personvern",
  "/no/kjopsvilkar": "Kjøpsvilkår",
};

const campaignMedia: Readonly<Record<string, readonly string[]>> = {
  google: ["cpc", "ppc", "organic"],
  bing: ["cpc", "ppc", "organic"],
  newsletter: ["email"],
  tiktok: ["social", "organic_social", "paid_social", "promote"],
  facebook: ["social", "organic_social", "paid_social"],
  instagram: ["social", "organic_social", "paid_social"],
  share: ["referral"],
};
const publicCampaigns = new Set(["brand", "books", "bocker", "newsletter"]);
const referrals = new Set([
  "google.com", "google.se", "google.no", "google.co.uk", "bing.com", "duckduckgo.com", "search.yahoo.com",
  "tiktok.com", "vm.tiktok.com", "vt.tiktok.com", "facebook.com", "m.facebook.com", "l.facebook.com",
  "lm.facebook.com", "instagram.com", "l.instagram.com", "youtube.com", "linkedin.com",
]);

export function ga4WebPage(url: URL) {
  if (url.origin !== origin || !Object.hasOwn(publicPages, url.pathname) || !permittedFragments.has(url.hash)) return;
  const params = url.searchParams;
  const source = params.get("utm_source") ?? "";
  const medium = params.get("utm_medium") ?? "";
  const campaign = params.get("utm_campaign");
  if (url.search) {
    if (!Object.hasOwn(campaignMedia, source) || !campaignMedia[source].includes(medium)
      || (campaign !== null && !publicCampaigns.has(campaign))) return;
    const expected = new URLSearchParams({ utm_source: source, utm_medium: medium });
    if (campaign !== null) expected.set("utm_campaign", campaign);
    if (params.size !== expected.size || [...params].some(([key, value]) => expected.get(key) !== value)) return;
    return { page_location: origin + url.pathname + "?" + expected, page_title: publicPages[url.pathname] };
  }
  return { page_location: origin + url.pathname, page_title: publicPages[url.pathname] };
}

export function ga4WebReferrer(value: string) {
  if (value) {
    const url = new URL(value);
    if (url.origin === origin) {
      return Object.hasOwn(publicPages, url.pathname) && !isIqPage(url.pathname) ? origin + url.pathname : origin + "/";
    }
    if (url.protocol === "https:" && !url.port && referrals.has(url.hostname.replace(/^www\./, ""))) return url.origin + "/";
  }
  // An own-origin value prevents gtag from falling back to document.referrer.
  return origin + "/";
}

type Navigation = EventTarget & { currentEntry: { url: string | null } | null };
type GaWindow = Window & {
  navigation?: Navigation;
  dataLayer?: IArguments[];
  gtag?: (...args: unknown[]) => void;
} & Partial<Record<typeof disableKey, boolean>>;

const ga = () => window as GaWindow;
let suppressed = false;
let started = false;
let withdrawn = false;
let previousPath = "";
let initialReferrer = "";
let renderedPath = "";
type IqStage = "test_start" | "test_complete" | "paywall_view" | "begin_checkout" | "test_progress_25" | "test_progress_50" | "test_progress_75";
const iqStages = new Set<IqStage>();

export const ga4WebChoiceKeys = [choiceKey, previousWebChoiceKey] as const;

export function ga4WebChoice(): Consent {
  try {
    if (suppressed) return "denied";
    const choice = localStorage.getItem(choiceKey);
    if (choice === "granted" || choice === "denied") return choice;
    const previousWebChoice = localStorage.getItem(previousWebChoiceKey);
    if (previousWebChoice === "denied"
      || (previousWebChoice !== "granted" && localStorage.getItem(previousServerChoiceKey) === "denied")) return "denied";
  } catch { return "denied"; }
  return "unknown";
}

export function ga4WebTrafficGranted() {
  const choice = ga4WebChoice();
  if (choice !== "unknown") return choice === "granted";
  try { return localStorage.getItem(previousWebChoiceKey) === "granted"; }
  catch { return false; }
}

function isIqPage(path: string) {
  return path === iqLandingPath || path === iqTestPath;
}

function pause() {
  ga()[disableKey] = true;
}

export function stopGa4Web() {
  pause();
  if (started) withdrawn = true;
  previousPath = "";
  // Leave the opt-out flag set so withdrawal cannot generate a consent ping.
  for (const cookie of document.cookie.split(";")) {
    const name = cookie.split("=")[0].trim();
    if (name.startsWith(cookiePrefix + "_ga")) document.cookie = `${name}=; Max-Age=0; Path=/; Secure`;
  }
}

export function setGa4WebChoice(allow: boolean) {
  suppressed = !allow;
  try { localStorage.setItem(choiceKey, allow ? "granted" : "denied"); }
  catch { /* A missing saved permission cannot enable the tag. */ }
  if (!allow) stopGa4Web();
  if (allow && withdrawn && ga4WebChoice() === "granted") window.location.reload();
}

export function ga4WebEligible(path: string) {
  return Object.hasOwn(publicPages, path);
}

function sync() {
  const browser = ga();
  if (!browser.navigation || !browser.navigation.currentEntry?.url
    || statisticsPreference() !== "granted" || !ga4WebTrafficGranted()) {
    if (started) stopGa4Web();
    return;
  }
  if (withdrawn) return;
  const url = new URL(window.location.href);
  const view = ga4WebPage(url);
  if (!view || (isIqPage(url.pathname) && ga4WebChoice() !== "granted")) {
    if (started) {
      pause();
      previousPath = "";
    }
    return;
  }
  if (url.pathname !== renderedPath) return;
  if (document.visibilityState !== "visible") return;
  const context = {
    ...view,
    page_referrer: previousPath ? origin + previousPath : initialReferrer,
    ignore_referrer: !previousPath && initialReferrer === origin + "/",
  };
  const isNewPage = previousPath !== url.pathname;
  // Initialize the standard tag with the filtered context before loading Google's script.
  if (!started) {
    started = true;
    browser.navigation.addEventListener("navigate", event => {
      const { destination } = event as Event & { destination: { url: string; sameDocument: boolean } };
      if (!destination.sameDocument) return;
      const target = new URL(destination.url);
      if (!ga4WebPage(target) || (isIqPage(target.pathname) && ga4WebChoice() !== "granted")) {
        pause();
        previousPath = "";
      }
    });
    browser.navigation.addEventListener("currententrychange", sync);
    browser.dataLayer = [];
    // gtag.js expects the arguments object in each dataLayer entry.
    // eslint-disable-next-line prefer-rest-params
    browser.gtag = function () { browser.dataLayer?.push(arguments); };
    browser[disableKey] = false;
    browser.gtag("consent", "default", denied);
    browser.gtag("consent", "update", { analytics_storage: "granted" });
    browser.gtag("set", "ads_data_redaction", true);
    browser.gtag("js", new Date());
    browser.gtag("config", GA_MEASUREMENT_ID, {
      ...context, send_page_view: false, allow_google_signals: false,
      allow_ad_personalization_signals: false, cookie_prefix: cookiePrefix, cookie_domain: "none",
      cookie_flags: "SameSite=Lax;Secure", cookie_expires: 60 * 60 * 24 * 90,
    });
    const script = document.createElement("script");
    script.id = "relationsvarning-ga4";
    script.async = true;
    script.referrerPolicy = "no-referrer";
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
    document.head.appendChild(script);
  } else {
    browser[disableKey] = false;
    if (isNewPage) browser.gtag?.("config", GA_MEASUREMENT_ID, { ...context, update: true, send_page_view: false });
  }
  if (isNewPage) {
    previousPath = url.pathname;
    browser.gtag?.("event", "page_view", { ...context, send_to: GA_MEASUREMENT_ID });
  }
}

export function syncGa4Web(path: string) {
  if (!initialReferrer) initialReferrer = ga4WebReferrer(document.referrer);
  renderedPath = path;
  sync();
}

export function recordGa4IqStage(stage: IqStage, version?: "iq2-presentation-3") {
  if (!started || withdrawn) return false;
  const browser = ga();
  if (browser[disableKey] || renderedPath !== iqTestPath
    || previousPath !== iqTestPath || statisticsPreference() !== "granted" || ga4WebChoice() !== "granted"
    || document.visibilityState !== "visible" || iqStages.has(stage)) return false;
  const url = new URL(window.location.href);
  if (url.pathname !== iqTestPath || !ga4WebPage(url)) return false;
  try {
    browser.gtag?.("event", stage, {
      send_to: GA_MEASUREMENT_ID,
      page_location: origin + iqTestPath,
      page_title: publicPages[iqTestPath],
      test_id: "iq_test",
      ...(version?{test_version:version}:{}),
      ...(stage === "begin_checkout" ? { items: [{ item_id: "iq_test", item_name: "IQ-test" }] } : {}),
    });
    iqStages.add(stage);
    return true;
  } catch { /* Optional reporting must never interrupt a test or checkout. */ }
  return false;
}

export function resetGa4IqStages() { iqStages.clear(); }
