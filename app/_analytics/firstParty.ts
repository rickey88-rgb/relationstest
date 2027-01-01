import { testConfig } from "./config";
import { explore } from "../../content/persona-explore";

export const firstPartyEnabled = process.env.NEXT_PUBLIC_RV_FIRST_PARTY_ANALYTICS === "1";
export const siteConsentVersion = "internal-site-v4";
export const productConsentVersion = "internal-products-v2";
export const progressMetrics = [[25, "test_progress_25"], [50, "test_progress_50"], [75, "test_progress_75"]] as const;
const testMetrics = ["test_start", "test_complete", "free_result_view", "premium_offer_view", "paywall_view",
  "test_checkout", ...progressMetrics.map(([, event]) => event)] as const;
const personaMetrics = ["persona_start_click", "persona_more_click", "persona_share_preview", "persona_share_save", "persona_share_native"] as const;
export const productMetrics = [...personaMetrics, "product_landing_view", ...testMetrics, "book_buy_click", "book_checkout_start", "iq2_qualified"] as const;
export type ProductMetric = typeof productMetrics[number];
const npfStatisticsProducts = ["adhd_test", "autism_test", "audhd_test", "audhd_test_no"] as const;
export type NpfStatisticsProduct = typeof npfStatisticsProducts[number];
export const isNpfStatisticsProduct = (product: string): product is NpfStatisticsProduct => npfStatisticsProducts.some(id => id === product);
export const freeTestProducts = {
  healthy_relationship_test: "Är min relation sund?",
  red_flags_quickcheck: "Röda flaggor i en relation",
} as const;
export type FreeResultProduct = NpfStatisticsProduct | keyof typeof freeTestProducts;

export const personaQuickSources = [
  { route: explore.social.href, name: "Introvert eller extrovert", quiz: "quick_social", referral: "persona_from_social" },
  { route: explore.profile.href, name: "Personlighetsprofil", quiz: "quick_profile", referral: "persona_from_profile" },
  { route: explore.strengths.href, name: "Personliga styrkor", quiz: "quick_strengths", referral: "persona_from_strengths" },
] as const;

export const landingGroups = ["home_sv", "home_no", "book_index", "unknown"] as const;
export type LandingGroup = typeof landingGroups[number];
export const trafficChannels = ["paid_search", "organic_search", "social", "email", "referral", "unknown"] as const;
export type TrafficChannel = typeof trafficChannels[number];
export const siteTrafficChannels = [...trafficChannels, "google_organic", "google_ads", "tiktok_organic", "tiktok_promote", "instagram", "facebook", "direct"] as const;
export type SiteTrafficChannel = typeof siteTrafficChannels[number];
export const siteLandingGroups = [...landingGroups, "book_pages", "tools", "other_public"] as const;
export type SiteLandingGroup = typeof siteLandingGroups[number];

const bookProducts = {
  "/adhd-playbook": "adhd_playbook",
  "/adhd-deluxe": "adhd_deluxe", "/audhd-bok": "audhd_bok", "/autism-bok": "autism_bok",
  "/du-tanker-sonder-dig-sjalv": "overthinking_book", "/lite-autism-har-val-ingen-dott-av": "lite_autism_book",
  "/nar-du-borjar-tvivla-pa-dig-sjalv": "steinler_book", "/no/hjernen-i-kryssild": "hjernen_i_kryssild",
} as const;
const bookProductIds = new Set<string>(Object.values(bookProducts));
const testLandingProducts = new Map<string, string>(Object.entries(testConfig).map(([id, test]) => [test.path.slice(0, -"/test".length) || test.path, id]));
const testProducts = new Map<string, string>(Object.entries(testConfig).map(([id, test]) => [test.path, id]));
testLandingProducts.set("/persona", "persona_test");
testLandingProducts.set("/persona-v61", "persona_test");
testLandingProducts.set("/traumabindning-i-relation", "trauma_bond_test");
testLandingProducts.set("/ar-min-relation-sund", "healthy_relationship_test");
testLandingProducts.set("/roda-flaggor-relation-test", "red_flags_quickcheck");
for (const source of personaQuickSources) testLandingProducts.set(source.route, source.quiz);

export function isProductMetricFor(product: string, metric: unknown): metric is ProductMetric {
  if (personaQuickSources.some(source => source.quiz === product)) {
    return metric === "product_landing_view" || metric === "test_start" || metric === "test_complete"
      || progressMetrics.some(([, event]) => event === metric);
  }
  if (personaQuickSources.some(source => source.referral === product)) {
    return metric === "product_landing_view" || metric === "test_start" || metric === "test_complete" || metric === "test_checkout";
  }
  if(product==="iq2_test")return metric==="product_landing_view"||metric==="iq2_qualified"||testMetrics.some(event=>event===metric&&event!=="free_result_view"&&event!=="premium_offer_view");
  if (product === "persona_test" && (metric === "free_result_view" || personaMetrics.some(m => m === metric))) return true;
  if (metric === "book_buy_click") return product === "adhd_playbook";
  if (bookProductIds.has(product)) return metric === "product_landing_view" || metric === "book_checkout_start";
  if (Object.hasOwn(freeTestProducts, product)) {
    return metric === "product_landing_view" || metric === "free_result_view" || metric === "test_start"
      || metric === "test_complete" || progressMetrics.some(([, event]) => event === metric);
  }
  if (product !== "persona_test" && !Object.hasOwn(testConfig, product)) return false;
  if (metric === "free_result_view" || metric === "premium_offer_view") return isNpfStatisticsProduct(product);
  return metric === "product_landing_view" || testMetrics.some(event => event === metric);
}

export function landingProduct(path: string) {
  const key = pathKey(path);
  return bookProductAt(key) ?? testLandingProducts.get(key);
}

export function testProductAt(path: string) {
  return testProducts.get(pathKey(path));
}

export function bookProductAt(path: string) {
  const key = pathKey(path);
  return Object.hasOwn(bookProducts, key) ? bookProducts[key as keyof typeof bookProducts] : undefined;
}

export const campaignKeyPattern = /^[a-z][a-z0-9_-]{1,39}$/;
export function parseCampaignAllowlist(raw?: string): ReadonlyMap<string, SiteTrafficChannel> {
  const campaigns = new Map<string, SiteTrafficChannel>();
  try {
    const list: unknown = JSON.parse(raw ?? "[]");
    if (!Array.isArray(list) || list.length > 50) return campaigns;
    for (const entry of list) {
      if (!entry || typeof entry !== "object" || Object.keys(entry).length !== 2 || typeof entry.key !== "string"
        || !campaignKeyPattern.test(entry.key) || campaigns.has(entry.key)
        || !siteTrafficChannels.some(channel => channel === entry.channel) || ["unknown", "direct"].includes(entry.channel)) return new Map();
      campaigns.set(entry.key, entry.channel);
    }
  } catch { return new Map(); }
  return campaigns;
}
const campaigns = parseCampaignAllowlist(process.env.NEXT_PUBLIC_RV_TRAFFIC_CAMPAIGNS);
export function isAllowedCampaign(campaign: string, channel: unknown) {
  return campaigns.get(campaign) !== undefined && campaigns.get(campaign) === channel;
}
const visitActivityKey = "rv_internal_visit_activity_v2";
const quietTime = 30 * 60 * 1000;
const siteActivityKey = "rv_internal_tab_v4";
const excludedPathParts = new Set(["api", "mina-sidor", "kontrollcenter", "checkout", "tack", "takk", "betalning",
  "bekrafta", "avsluta", "logga-in", "login", "admin", "preview", "uppdrag-granskning-adhd"]);
const inlineQuestionnaires = new Set(["/ar-min-relation-sund", "/roda-flaggor-relation-test", "/persona-v61", ...personaQuickSources.map(source => source.route)]);
const socialHosts = new Set(["facebook.com", "www.facebook.com", "l.facebook.com", "instagram.com", "l.instagram.com", "www.instagram.com", "tiktok.com", "www.tiktok.com"]);

function pathKey(path: string) { return path.replace(/\/$/, "") || "/"; }

export function isPublicStatisticsPath(path: string) {
  return /^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+)*\/?)?$/.test(path)
    && !inlineQuestionnaires.has(pathKey(path))
    && !path.split("/").some(part => part === "test" || excludedPathParts.has(part) || part.startsWith("dev-"));
}

export function automaticStatisticsPrompt(path: string) {
  return isPublicStatisticsPath(path);
}

export function firstPartyBook(path: string) {
  return bookProductAt(path) !== undefined;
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

const googleHosts = new Set(["google.com", "www.google.com", "google.se", "www.google.se", "google.no", "www.google.no", "google.co.uk", "www.google.co.uk"]);
const tiktokHosts = new Set(["tiktok.com", "www.tiktok.com", "m.tiktok.com", "vm.tiktok.com", "vt.tiktok.com"]);
const instagramHosts = new Set(["instagram.com", "www.instagram.com", "l.instagram.com"]);
const facebookHosts = new Set(["facebook.com", "www.facebook.com", "m.facebook.com", "l.facebook.com", "lm.facebook.com", "fb.com"]);

export function siteTraffic(location: URL, referrer: string): { channel: SiteTrafficChannel; campaign?: string } {
  const channel = classifySiteTraffic(location, referrer);
  const campaign = location.searchParams.get("utm_campaign");
  return campaign && isAllowedCampaign(campaign, channel) ? { channel, campaign } : { channel };
}

function classifySiteTraffic(location: URL, referrer: string): SiteTrafficChannel {
  let from: URL | undefined;
  try { from = new URL(referrer); } catch { /* Missing referrers are common in embedded browsers. */ }
  if (from && (from.origin === location.origin || ["relationsvarning.se", "www.relationsvarning.se", "checkout.stripe.com", "buy.stripe.com"].includes(from.hostname))) return "unknown";

  const params = location.searchParams;
  const source = params.get("utm_source")?.toLowerCase();
  const medium = params.get("utm_medium")?.toLowerCase() ?? "";
  const hasGoogleClickMarker = ["gclid", "gbraid", "wbraid"].some(key => params.has(key));
  if ((source === "google" && ["cpc", "ppc", "paid_search"].includes(medium)) || (!source && hasGoogleClickMarker && !params.has("ttclid"))) return "google_ads";
  if (source === "google" && medium === "organic") return "google_organic";
  if (source === "tiktok" && medium === "promote") return "tiktok_promote";
  if (source === "tiktok" && ["social", "organic", "organic_social"].includes(medium) && !params.has("ttclid")) return "tiktok_organic";
  if (["instagram", "facebook"].includes(source ?? "") && ["social", "organic", "organic_social", "paid_social"].includes(medium)) return source as "instagram" | "facebook";
  if (source === "direct" && medium === "none" && !from && !hasGoogleClickMarker && !params.has("ttclid")) return "direct";
  if (source || medium || params.has("ttclid") || params.has("utm_campaign")) {
    if (source === "tiktok" && medium === "paid_social") return "social";
    if (source === "bing" && ["cpc", "ppc", "paid_search"].includes(medium)) return "paid_search";
    if (source === "newsletter" && medium === "email") return "email";
    if (source === "share" && medium === "referral") return "referral";
    return "unknown";
  }
  if (!from || !["http:", "https:"].includes(from.protocol)) return "unknown";
  if (googleHosts.has(from.hostname)) return "google_organic";
  if (tiktokHosts.has(from.hostname)) return "tiktok_organic";
  if (instagramHosts.has(from.hostname)) return "instagram";
  if (facebookHosts.has(from.hostname)) return "facebook";
  return trafficChannel(location, referrer);
}

export function recordSiteView(path: string) {
  if (!isPublicStatisticsPath(path)) return;
  const now = Date.now();
  let visit: { landing: SiteLandingGroup; channel: SiteTrafficChannel; campaign?: string } | null = null;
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
      visit = known ? { landing, ...siteTraffic(current, document.referrer) } : { landing, channel: "unknown" };
    }
  } catch { /* Sidvisningen kan fortfarande räknas vid blockerad fliklagring. */ }
  void collect({ event: "site_view", ...visit }, siteConsentVersion).catch(() => {});
}

// A direct transition in this tab only. Never persist a referrer or attach it
// to a user, an answer, a URL or a checkout. Consent is managed by AnalyticsProvider.
let personaReferral: string | undefined;
export function updatePersonaSource(path: string, previousConsentedLanding?: string) {
  if (path === "/persona/test") return;
  personaReferral = path === "/persona"
    ? personaQuickSources.find(item => item.route === previousConsentedLanding)?.referral
    : undefined;
}

async function sendCounter(product: string, event: ProductMetric) {
  try { return (await collect({ event, product }, productConsentVersion)).status === 204; }
  catch { return false; }
}

export function sendProductMetric(product: string, event: ProductMetric) {
  // Dispatch both counters before a possible navigation to checkout.
  if (product === "persona_test" && personaReferral && isProductMetricFor(personaReferral, event)) {
    void sendCounter(personaReferral, event);
  }
  return sendCounter(product, event);
}

export function clearVisitActivity() {
  try {
    window.sessionStorage.removeItem(visitActivityKey);
    window.sessionStorage.removeItem("rv_internal_tab_v3");
    window.sessionStorage.removeItem(siteActivityKey);
  } catch { /* Browser storage is optional. */ }
}
