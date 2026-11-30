export const firstPartyEnabled = process.env.NEXT_PUBLIC_RV_FIRST_PARTY_ANALYTICS === "1";
export const firstPartyConsentVersion = "internal-v2";
export const previousFirstPartyConsentVersion = "internal-v1";

export const firstPartyEvents = [
  "public_view", "book_view", "book_checkout", "test_start", "test_complete", "test_checkout",
] as const;
export type FirstPartyEvent = typeof firstPartyEvents[number];
export const testStages = ["test_start", "test_complete", "test_checkout"] as const;
export type TestStage = typeof testStages[number];
export const landingGroups = ["home_sv", "home_no", "book_index", "unknown"] as const;
export type LandingGroup = typeof landingGroups[number];
export const trafficChannels = ["paid_search", "organic_search", "social", "email", "referral", "unknown"] as const;
export type TrafficChannel = typeof trafficChannels[number];

const publicRoutes = new Set(["/", "/bocker", "/no", "/no/audhd-test"]);
const bookRoutes = new Set([
  "/adhd-deluxe", "/audhd-bok", "/autism-bok", "/du-tanker-sonder-dig-sjalv",
  "/lite-autism-har-val-ingen-dott-av", "/nar-du-borjar-tvivla-pa-dig-sjalv", "/no/hjernen-i-kryssild",
]);
const visitActivityKey = "rv_internal_visit_activity_v2";
const quietTime = 30 * 60 * 1000;
const socialHosts = new Set(["facebook.com", "www.facebook.com", "l.facebook.com", "instagram.com", "l.instagram.com", "www.instagram.com", "tiktok.com", "www.tiktok.com"]);

function pathKey(path: string) { return path.replace(/\/$/, "") || "/"; }

export function firstPartyPage(path: string) {
  return publicRoutes.has(pathKey(path));
}

export function firstPartyBook(path: string) {
  return bookRoutes.has(pathKey(path));
}

export function marketFor(path: string) {
  return path === "/no" || path.startsWith("/no/") ? "no" : "sv";
}

function collect(payload: object) {
  return fetch("/api/intern-statistik", {
    method: "POST",
    body: JSON.stringify(payload),
    headers: { "Content-Type": "application/json", "X-RV-Statistics-Consent": firstPartyConsentVersion },
    credentials: "omit",
    referrerPolicy: "no-referrer",
    redirect: "error",
    keepalive: true,
    cache: "no-store",
  });
}

export function sendFirstParty(event: FirstPartyEvent, path: string) {
  try {
    void collect({ event, market: marketFor(path) }).catch(() => {});
    return true;
  } catch {
    return false;
  }
}

export async function sendTestStage(event: TestStage, flow: string, market: "sv" | "no") {
  try { return (await collect({ event, flow, market })).status === 204; }
  catch { return false; }
}

export function visitAttribution(location: URL, referrer: string, knownLanding: boolean): { landing: LandingGroup; channel: TrafficChannel } {
  const landings = { "/": "home_sv", "/no": "home_no", "/bocker": "book_index" } as const;
  const landing = knownLanding && Object.hasOwn(landings, pathKey(location.pathname))
    ? landings[pathKey(location.pathname) as keyof typeof landings] : "unknown";
  if (landing === "unknown") return { landing, channel: "unknown" };
  let source: URL | undefined;
  try { source = new URL(referrer); } catch { /* Missing referrers are common. */ }
  if (source && (source.origin === location.origin || ["checkout.stripe.com", "buy.stripe.com"].includes(source.hostname))) {
    return { landing, channel: "unknown" };
  }
  const medium = location.searchParams.get("utm_medium")?.toLowerCase();
  const taggedSource = location.searchParams.get("utm_source")?.toLowerCase();
  if (["google", "bing"].includes(taggedSource ?? "") && ["cpc", "ppc", "paid_search"].includes(medium ?? "")) return { landing, channel: "paid_search" };
  if (taggedSource === "newsletter" && medium === "email") return { landing, channel: "email" };
  if (["facebook", "instagram", "tiktok"].includes(taggedSource ?? "") && ["social", "organic_social", "paid_social"].includes(medium ?? "")) return { landing, channel: "social" };
  if (!source || !/^https?:$/.test(source.protocol)) return { landing, channel: "unknown" };
  if (/^(?:www\.)?(?:google\.(?:com|se|no|co\.uk)|bing\.com|duckduckgo\.com)$/.test(source.hostname)) return { landing, channel: "organic_search" };
  return { landing, channel: socialHosts.has(source.hostname) ? "social" : "referral" };
}

export function recordFirstPartyVisit(path: string) {
  try {
    const now = Date.now();
    const last = Number(window.sessionStorage.getItem(visitActivityKey));
    window.sessionStorage.setItem(visitActivityKey, String(now));
    if (last > 0 && now - last < quietTime) return;
    const navigation = window.performance?.getEntriesByType("navigation")[0];
    const knownLanding = Boolean(navigation && window.performance.timeOrigin >= last
      && pathKey(new URL(navigation.name).pathname) === pathKey(path));
    const { landing, channel } = visitAttribution(new URL(window.location.href), document.referrer, knownLanding);
    void collect({ event: "visit", landing, channel }).catch(() => {});
  } catch { /* Skip visit estimates when session storage or transport is unavailable. */ }
}

export function clearVisitActivity() {
  try { window.sessionStorage.removeItem(visitActivityKey); } catch { /* Browser storage is optional. */ }
}
