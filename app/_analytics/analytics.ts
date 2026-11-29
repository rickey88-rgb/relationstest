import { GA_MEASUREMENT_ID } from "./config";
import { npfLocalPreview } from "../_content/npfLocalPreview";

export const CONSENT_KEY = "rv_analytics_consent_v1";
export const CONSENT_EVENT = "rv:analytics-consent";
export const SETTINGS_EVENT = "rv:analytics-settings";
export const ATTEMPT_PREFIX = "rv_analytics_attempt_v1:";
export type Consent = "granted" | "denied" | "unknown";
type CoreEventName = "page_view" | "landing_view" | "book_landing_view" | "book_checkout_click" | "test_start" | "test_progress" | "test_complete" | "teaser_view" | "analysis_view" | "result_view" | "paywall_view" | "begin_checkout" | "purchase" | "cross_sell_view" | "cross_sell_click" | "related_guide_click" | "guide_to_test_click" | "quickcheck_start" | "quickcheck_complete" | "quickcheck_analysis_view" | "quickcheck_result_view" | "quickcheck_recommendation_view" | "quickcheck_specialist_test_click" | "quickcheck_share_click" | "quickcheck_share_success" | "healthy_relationship_test_start" | "healthy_relationship_test_complete" | "healthy_relationship_analysis_view" | "healthy_relationship_result_view" | "healthy_relationship_recommendation_view" | "healthy_relationship_specialist_click" | "healthy_relationship_share_click" | "healthy_relationship_share_success";
export type EventName = CoreEventName | "npf_landing_click" | "book_preview_click" | "book_recommendation_click" | "newsletter_form_view" | "newsletter_signup_submit" | "newsletter_signup_success" | "newsletter_signup_confirmed" | "tool_view" | "tool_start" | "tool_complete" | "tool_share" | "tool_copy_link" | "tool_copy_html" | "tool_copy_description" | "tool_schedule_create" | "tool_template_select" | "tool_routine_start" | "tool_routine_complete" | "tool_schedule_timer_start" | "tool_pdf_export" | "tool_print" | "weekly_book_view" | "weekly_book_click";
export type EcommerceItem = { item_id: string; item_name: string; price: number; quantity: number };
export type EventParams = Record<string, string | number | boolean | EcommerceItem[] | undefined>;
export type Ga4CheckoutAttribution = { clientId: string; sessionId: string };

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}
let memoryConsent: Consent | undefined;
const pending: { name: EventName; params: EventParams }[] = [];
let initialized = false;
export const CHECKOUT_NAVIGATION_TIMEOUT_MS = 500;
// Captured before any test effect removes paid=true/other query parameters.
const initialUrl = typeof window === "undefined" ? "" : window.location.href;
const initialReferrer = typeof document === "undefined" ? "" : document.referrer;
let lastPage = "";
const allowedParams = new Set(["test_id", "test_name", "attempt_id", "paywall_version", "release_id", "page_path", "progress_percent", "current_question", "total_questions", "completion_time_seconds", "price", "value", "currency", "transaction_id", "items", "page_location", "page_referrer", "page_title", "source_test", "recommended_test", "source_product", "source_product_type", "recommended_product", "recommended_product_type", "offer_position", "product_id", "product_name", "offer_type", "source_page", "destination_page", "position", "destination_test", "cta_label", "target_route", "dominant_dimension", "weakest_dimension", "recommendation_position", "share_method", "teaser_type", "tool_id", "template_id"]);
const campaignKeys = ["gclid", "dclid", "gbraid", "wbraid", "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "utm_id"];

export function privateAnalyticsPath(pathname: string) {
  return ["/mina-sidor", "/auth", "/logga-in", "/logga-ut", "/api/account", "/no/hjernen-i-kryssild/takk"].some(path => pathname === path || pathname.startsWith(path + "/"));
}
function privateAnalyticsPage() {
  try { return typeof window !== "undefined" && privateAnalyticsPath(new URL(window.location.href).pathname); } catch { return false; }
}

export function consent(): Consent {
  if (npfLocalPreview) return "denied";
  if (typeof window === "undefined") return "unknown";
  if (memoryConsent) return memoryConsent;
  try { const saved = localStorage.getItem(CONSENT_KEY); return saved === "granted" || saved === "denied" ? saved : "unknown"; } catch { return "unknown"; }
}
export function safeLocation(raw: string) {
  try { const url = new URL(raw); if (privateAnalyticsPath(url.pathname)) return url.origin + "/mina-sidor"; const query = new URLSearchParams(); for (const key of campaignKeys) { const value = url.searchParams.get(key); if (value) query.set(key,value); } return url.origin + url.pathname + (query.size ? "?" + query.toString() : ""); } catch { return ""; }
}
function referrer(raw: string) { try { const url = new URL(raw); return privateAnalyticsPath(url.pathname) ? "" : url.origin + url.pathname; } catch { return ""; } }
function safeEventParams(params: EventParams): EventParams {
  // Never accept answers, test scores, profile types, question text or arbitrary parameters.
  const safe: EventParams = {};
  for (const [key, value] of Object.entries(params)) {
    if (!allowedParams.has(key) || value === undefined) continue;
    if (key === "items") {
      if (!Array.isArray(value)) continue;
      const items = value.filter((item): item is EcommerceItem => Boolean(item) && typeof item.item_id === "string" && typeof item.item_name === "string" && Number.isFinite(item.price) && Number.isFinite(item.quantity));
      if (items.length) safe.items = items;
    } else if (typeof value === "string" || typeof value === "boolean" || (typeof value === "number" && Number.isFinite(value))) safe[key] = value;
  }
  return safe;
}
export function trackEvent(name: EventName, params: EventParams = {}): boolean {
  try {
    if (typeof window === "undefined" || privateAnalyticsPage() || consent() !== "granted") return false;
    const safe = safeEventParams(params);
    if (typeof window.gtag !== "function" || !initialized) {
      if (pending.length >= 100) return false;
      pending.push({name,params:safe});
    } else window.gtag("event", name, { ...safe, send_to: GA_MEASUREMENT_ID, transport_type: "beacon" });
    if (process.env.NODE_ENV === "development") console.debug("[GA4]",name,safe);
    return true;
  } catch { return false; }
}
export function trackEventBeforeNavigation(name: EventName, params: EventParams, navigate: () => void): boolean {
  let completed = false;
  let timeout: number | undefined;
  const finish = () => {
    if (completed) return;
    completed = true;
    if (timeout !== undefined) window.clearTimeout(timeout);
    try { navigate(); } catch { /* A failed navigation must not break the page. */ }
  };
  try {
    if (typeof window === "undefined" || privateAnalyticsPage() || consent() !== "granted" || typeof window.gtag !== "function" || !initialized) {
      finish();
      return false;
    }
    timeout = window.setTimeout(finish, CHECKOUT_NAVIGATION_TIMEOUT_MS);
    window.gtag("event", name, {
      ...safeEventParams(params),
      send_to: GA_MEASUREMENT_ID,
      transport_type: "beacon",
      event_callback: finish,
      event_timeout: CHECKOUT_NAVIGATION_TIMEOUT_MS,
    });
    return true;
  } catch {
    finish();
    return false;
  }
}

function gaValue(field: "client_id" | "session_id"): Promise<string | null> {
  return new Promise(resolve => {
    if (typeof window === "undefined" || typeof window.gtag !== "function" || !initialized) return resolve(null);
    let finished = false;
    const finish = (value: unknown) => {
      if (finished) return;
      finished = true;
      window.clearTimeout(timeout);
      resolve(typeof value === "string" || typeof value === "number" ? String(value) : null);
    };
    const timeout = window.setTimeout(() => finish(null), 400);
    try { window.gtag("get", GA_MEASUREMENT_ID, field, finish); } catch { finish(null); }
  });
}

/**
 * Gets GA4's own pseudonymous browser/session identifiers only after opt-in.
 * No URL, referrer, answer, score, or profile data is sent to the server.
 */
export async function captureGa4CheckoutAttribution(): Promise<Ga4CheckoutAttribution | null> {
  if (consent() !== "granted") return null;
  const [clientId, sessionId] = await Promise.all([gaValue("client_id"), gaValue("session_id")]);
  if (!clientId || !sessionId) return null;
  if (!/^[1-9][0-9]{0,19}\.[1-9][0-9]{0,19}$/.test(clientId) || !/^[1-9][0-9]{0,14}$/.test(sessionId)) return null;
  return { clientId, sessionId };
}
export function initializeAnalytics() {
  try {
  if (privateAnalyticsPage()) {
    (window as unknown as Record<string,unknown>)[`ga-disable-${GA_MEASUREMENT_ID}`] = true;
    pending.length = 0; lastPage = ""; return;
  }
  if (typeof window === "undefined" || consent() !== "granted") return;
  (window as unknown as Record<string,unknown>)[`ga-disable-${GA_MEASUREMENT_ID}`] = false;
  if (initialized) return;
  window.dataLayer = window.dataLayer || [];
  // eslint-disable-next-line prefer-rest-params -- gtag's documented queue format uses the function arguments object.
  window.gtag = window.gtag || function () { window.dataLayer?.push(arguments); };
  window.gtag("consent", "default", { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
  window.gtag("consent", "update", { analytics_storage: "granted" });
  window.gtag("js", new Date());
  window.gtag("config", GA_MEASUREMENT_ID, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false, page_location: safeLocation(initialUrl), page_referrer: referrer(initialReferrer), cookie_flags: "SameSite=Lax;Secure" });
  initialized = true;
  } catch { /* Analytics must never break rendering, even when scripts are blocked. */ }
}
export function flushEvents() {
  if (privateAnalyticsPage() || !initialized || consent() !== "granted" || typeof window.gtag !== "function") return;
  for (const item of pending.splice(0)) trackEvent(item.name,item.params);
}
export function pageView(pathname: string) {
  if (privateAnalyticsPath(pathname)) { lastPage = ""; return; }
  if (typeof window === "undefined" || consent() !== "granted") return;
  const normalized = pathname.replace(/\/$/, "") || "/";
  if (normalized === lastPage) return;
  const initialPath = initialUrl ? new URL(initialUrl).pathname.replace(/\/$/, "") || "/" : "";
  const location = !lastPage && initialPath === normalized ? safeLocation(initialUrl) : safeLocation(window.location.href);
  try { window.gtag?.("set", { page_location: location, page_title: document.title }); } catch { /* Optional analytics. */ }
  if (trackEvent("page_view", { page_path: normalized, page_location: location, page_title: document.title, page_referrer: lastPage ? window.location.origin + lastPage : referrer(initialReferrer) })) lastPage = normalized;
}
export function setConsent(value: "granted" | "denied") {
  memoryConsent = value;
  try { localStorage.setItem(CONSENT_KEY,value); } catch { /* Choice still works for this page. */ }
  if (value === "denied") {
    (window as unknown as Record<string,unknown>)[`ga-disable-${GA_MEASUREMENT_ID}`] = true;
    pending.length = 0;
    lastPage = "";
    try { window.gtag?.("consent", "update", { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" }); } catch { /* Never affect the site. */ }
    for (const storage of ["localStorage", "sessionStorage"] as const) {
      try { const target = window[storage]; for (let i=target.length-1;i>=0;i--) { const key = target.key(i); if (key?.startsWith(ATTEMPT_PREFIX)) target.removeItem(key); } } catch { /* Blocked storage. */ }
    }
    const host = window.location.hostname;
    for (const cookie of document.cookie.split(";")) {
      const name = cookie.split("=")[0].trim();
      if (!/^_ga(?:_|$)/.test(name)) continue;
      for (const domain of ["",host,"."+host,"."+host.split(".").slice(-2).join(".")]) document.cookie = `${name}=; Max-Age=0; path=/;${domain ? ` domain=${domain};` : ""}`;
    }
  } else if (initialized) {
    (window as unknown as Record<string,unknown>)[`ga-disable-${GA_MEASUREMENT_ID}`] = false;
    try { window.gtag?.("consent", "update", { analytics_storage: "granted" }); } catch { /* Optional analytics. */ }
  }
  window.dispatchEvent(new Event(CONSENT_EVENT));
}
