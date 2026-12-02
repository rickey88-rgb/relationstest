import { testConfig } from "./config";

export const firstPartyEnabled = process.env.NEXT_PUBLIC_RV_FIRST_PARTY_ANALYTICS === "1";
export const siteConsentVersion = "internal-site-v3";
export const productConsentVersion = "internal-tests-v1";
export const productMetrics = ["test_start", "test_complete", "paywall_view", "test_checkout"] as const;
export type ProductMetric = typeof productMetrics[number];
export const isStatisticsProduct = (product: string) => product === "persona_test" || Object.hasOwn(testConfig, product);

export type FirstPartyEvent = "book_view" | "book_checkout";
export const landingGroups = ["home_sv", "home_no", "book_index", "unknown"] as const;
export type LandingGroup = typeof landingGroups[number];
export const trafficChannels = ["paid_search", "organic_search", "social", "email", "referral", "unknown"] as const;
export type TrafficChannel = typeof trafficChannels[number];
export const siteLandingGroups = [...landingGroups, "book_pages", "tools", "other_public"] as const;
export type SiteLandingGroup = typeof siteLandingGroups[number];

const bookRoutes = new Set([
  "/adhd-deluxe", "/audhd-bok", "/autism-bok", "/du-tanker-sonder-dig-sjalv",
  "/lite-autism-har-val-ingen-dott-av", "/nar-du-borjar-tvivla-pa-dig-sjalv", "/no/hjernen-i-kryssild",
]);
const visitActivityKey = "rv_internal_visit_activity_v2";
const quietTime = 30 * 60 * 1000;
const siteActivityKey = "rv_internal_tab_v3";
const excludedPathParts = new Set(["api", "mina-sidor", "kontrollcenter", "checkout", "tack", "takk", "betalning",
  "bekrafta", "avsluta", "logga-in", "login", "admin", "preview", "uppdrag-granskning-adhd"]);
const inlineQuestionnaires = new Set(["/ar-min-relation-sund", "/roda-flaggor-relation-test", "/persona-v61"]);
const socialHosts = new Set(["facebook.com", "www.facebook.com", "l.facebook.com", "instagram.com", "l.instagram.com", "www.instagram.com", "tiktok.com", "www.tiktok.com"]);

function pathKey(path: string) { return path.replace(/\/$/, "") || "/"; }

export function isPublicStatisticsPath(path: string) {
  return /^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+)*\/?)?$/.test(path)
    && !path.split("/").some(part => excludedPathParts.has(part) || part.startsWith("dev-"));
}

export function automaticStatisticsPrompt(path: string) {
  return isPublicStatisticsPath(path) && !inlineQuestionnaires.has(pathKey(path)) && !path.split("/").includes("test");
}

export function firstPartyBook(path: string) {
  return bookRoutes.has(pathKey(path));
}

export function marketFor(path: string) {
  return path === "/no" || path.startsWith("/no/") ? "no" : "sv";
}

function collect(payload: object, version: string) {
  return fetch("/api/intern-statistik", {
    method: "POST",
    body: JSON.stringify(payload),
    headers: { "Content-Type": "application/json", "X-RV-Statistics-Consent": version },
    credentials: "omit",
    referrerPolicy: "no-referrer",
    redirect: "error",
    keepalive: true,
    cache: "no-store",
  });
}

export function sendFirstParty(event: FirstPartyEvent, path: string) {
  try {
    void collect({ event, market: marketFor(path) }, siteConsentVersion).catch(() => {});
    return true;
  } catch {
    return false;
  }
}

export function visitAttribution(location: URL, referrer: string, knownLanding: boolean): { landing: LandingGroup; channel: TrafficChannel } {
  const landings = { "/": "home_sv", "/no": "home_no", "/bocker": "book_index" } as const;
  const landing = knownLanding && Object.hasOwn(landings, pathKey(location.pathname))
    ? landings[pathKey(location.pathname) as keyof typeof landings] : "unknown";
  return { landing, channel: landing === "unknown" ? "unknown" : trafficChannel(location, referrer) };
}

function trafficChannel(location: URL, referrer: string): TrafficChannel {
  let source: URL | undefined;
  try { source = new URL(referrer); } catch { /* Missing referrers are common. */ }
  if (source && (source.origin === location.origin || ["checkout.stripe.com", "buy.stripe.com"].includes(source.hostname))) {
    return "unknown";
  }
  const medium = location.searchParams.get("utm_medium")?.toLowerCase();
  const taggedSource = location.searchParams.get("utm_source")?.toLowerCase();
  if (["google", "bing"].includes(taggedSource ?? "") && ["cpc", "ppc", "paid_search"].includes(medium ?? "")) return "paid_search";
  if (taggedSource === "newsletter" && medium === "email") return "email";
  if (["facebook", "instagram", "tiktok"].includes(taggedSource ?? "") && ["social", "organic_social", "paid_social"].includes(medium ?? "")) return "social";
  if (!source || !/^https?:$/.test(source.protocol)) return "unknown";
  if (/^(?:www\.)?(?:google\.(?:com|se|no|co\.uk)|bing\.com|duckduckgo\.com)$/.test(source.hostname)) return "organic_search";
  return socialHosts.has(source.hostname) ? "social" : "referral";
}

export function recordSiteView(path: string) {
  if (!isPublicStatisticsPath(path)) return;
  const now = Date.now();
  let visit: { landing: SiteLandingGroup; channel: TrafficChannel } | null = null;
  try {
    const last = Number(window.sessionStorage.getItem(siteActivityKey));
    window.sessionStorage.setItem(siteActivityKey, String(now));
    if (!last || now - last >= quietTime || now < last) {
      const current = new URL(window.location.href);
      const navigation = window.performance?.getEntriesByType("navigation")[0];
      const known = Boolean(navigation && window.performance.timeOrigin >= last
        && pathKey(new URL(navigation.name).pathname) === pathKey(path));
      const landing: SiteLandingGroup = !known ? "unknown" : path === "/" ? "home_sv"
        : pathKey(path) === "/no" ? "home_no" : pathKey(path) === "/bocker" ? "book_index"
        : firstPartyBook(path) ? "book_pages" : path === "/verktyg" || path.startsWith("/verktyg/") ? "tools" : "other_public";
      visit = { landing, channel: known ? trafficChannel(current, document.referrer) : "unknown" };
    }
  } catch { /* Sidvisningen kan fortfarande räknas vid blockerad fliklagring. */ }
  void collect({ event: "site_view", ...visit }, siteConsentVersion).catch(() => {});
}

export async function sendProductMetric(product: string, event: ProductMetric) {
  try { return (await collect({ event, product }, productConsentVersion)).status === 204; }
  catch { return false; }
}

export function clearVisitActivity() {
  try {
    window.sessionStorage.removeItem(visitActivityKey);
    window.sessionStorage.removeItem(siteActivityKey);
  } catch { /* Browser storage is optional. */ }
}
