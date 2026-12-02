import { GA_MEASUREMENT_ID } from "./config";
import { npfLocalPreview } from "../_content/npfLocalPreview";
import { clearVisitActivity, firstPartyBook, firstPartyEnabled, isPublicStatisticsPath, recordSiteView, sendFirstParty, type FirstPartyEvent } from "./firstParty";

export const CONSENT_KEY = firstPartyEnabled ? "rv_internal_analytics_consent_v3" : "rv_analytics_consent_v2";
export const PRODUCT_CONSENT_KEY = "rv_internal_test_statistics_v1";
export const CONSENT_EVENT = "rv:analytics-consent";
export const SETTINGS_EVENT = "rv:analytics-settings";
export const ATTEMPT_PREFIX = "rv_analytics_attempt_v1:";
export type Consent = "granted" | "denied" | "unknown";
type CoreEventName = "page_view" | "landing_view" | "book_landing_view" | "book_checkout_click" | "test_start" | "test_progress" | "test_complete" | "teaser_view" | "analysis_view" | "result_view" | "paywall_view" | "begin_checkout" | "purchase" | "cross_sell_view" | "cross_sell_click" | "related_guide_click" | "guide_to_test_click" | "quickcheck_start" | "quickcheck_complete" | "quickcheck_analysis_view" | "quickcheck_result_view" | "quickcheck_recommendation_view" | "quickcheck_specialist_test_click" | "quickcheck_share_click" | "quickcheck_share_success" | "healthy_relationship_test_start" | "healthy_relationship_test_complete" | "healthy_relationship_analysis_view" | "healthy_relationship_result_view" | "healthy_relationship_recommendation_view" | "healthy_relationship_specialist_click" | "healthy_relationship_share_click" | "healthy_relationship_share_success";
export type EventName = CoreEventName | "npf_landing_click" | "book_preview_click" | "book_recommendation_click" | "newsletter_form_view" | "newsletter_signup_submit" | "newsletter_signup_success" | "newsletter_signup_confirmed" | "tool_view" | "tool_start" | "tool_complete" | "tool_share" | "tool_copy_link" | "tool_copy_html" | "tool_copy_description" | "tool_schedule_create" | "tool_template_select" | "tool_routine_start" | "tool_routine_complete" | "tool_schedule_timer_start" | "tool_pdf_export" | "tool_print" | "weekly_book_view" | "weekly_book_click";
export type EcommerceItem = { item_id: string; item_name: string; price: number; quantity: number };
export type EventParams = Record<string, string | number | boolean | EcommerceItem[] | undefined>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const candidate = process.env.NEXT_PUBLIC_RV_SCOPED_GA4_TAG_ID?.trim();
// The legacy Google tag has an Ads destination. An explicitly verified,
// Analytics-only tag is required before any browser transmission resumes.
export const scopedGa4Tag = !firstPartyEnabled && candidate && /^G-[A-Z0-9]{5,20}$/.test(candidate) && candidate !== GA_MEASUREMENT_ID ? candidate : null;
const publicPages: Readonly<Record<string, string>> = { "/": "Relationsvarning", "/bocker": "Böcker", "/no": "Relationsvarning Norge" };
const stripeReferrers = new Set(["checkout.stripe.com", "buy.stripe.com"]);
const campaignSources = new Set(["google", "bing", "tiktok", "instagram", "facebook", "newsletter", "share"]);
const campaignMedia = new Set(["organic", "organic_social", "paid_social", "cpc", "email", "referral"]);
let memoryConsent: Consent | undefined;
let memoryProductConsent: Consent | undefined;
let initialized = false;
let lastPage = "";
let lastFirstPartyPage = "";

function pageKey(pathname: string) {
  const path = pathname.replace(/\/$/, "") || "/";
  return Object.hasOwn(publicPages, path) ? path : null;
}

export function privateAnalyticsPath(pathname: string) {
  return !pageKey(pathname);
}

export function statisticsPreference(): Consent {
  if (npfLocalPreview || typeof window === "undefined") return "denied";
  return storedChoice(CONSENT_KEY, memoryConsent);
}

function storedChoice(key: string, fallback: Consent = "unknown"): Consent {
  try {
    const saved = localStorage.getItem(key);
    return saved === "granted" || saved === "denied" ? saved : "unknown";
  } catch {
    return fallback;
  }
}

export function productStatisticsPreference(): Consent {
  if (!firstPartyEnabled || npfLocalPreview || typeof window === "undefined") return "denied";
  return storedChoice(PRODUCT_CONSENT_KEY, memoryProductConsent);
}

export function setProductStatisticsConsent(value: "granted" | "denied", notify = true) {
  memoryProductConsent = value;
  try { localStorage.setItem(PRODUCT_CONSENT_KEY, value); } catch { /* Apply the current-page choice. */ }
  if (notify) window.dispatchEvent(new Event(CONSENT_EVENT));
}

export function consent(): Consent {
  if (!scopedGa4Tag || typeof window === "undefined" || privateAnalyticsPath(new URL(window.location.href).pathname)) return "denied";
  return statisticsPreference();
}

export function safeLocation(raw: string) {
  try {
    const url = new URL(raw);
    const key = pageKey(url.pathname);
    if (!key) return "";
    const query = new URLSearchParams();
    const source = url.searchParams.get("utm_source")?.toLowerCase() ?? "";
    const medium = url.searchParams.get("utm_medium")?.toLowerCase() ?? "";
    if (campaignSources.has(source)) query.set("utm_source", source);
    if (campaignMedia.has(medium)) query.set("utm_medium", medium);
    return url.origin + key + (query.size ? "?" + query.toString() : "");
  } catch {
    return "";
  }
}

function referringSource(raw: string) {
  try {
    const url = new URL(raw);
    if (stripeReferrers.has(url.hostname)) return { page_referrer: "", ignore_referrer: true };
    if (url.origin === window.location.origin) return { page_referrer: "" };
    return /^https?:$/.test(url.protocol) ? { page_referrer: url.origin } : { page_referrer: "" };
  } catch {
    return { page_referrer: "" };
  }
}

function setTagDisabled(disabled: boolean) {
  const state = window as unknown as Record<string, unknown>;
  state[`ga-disable-${GA_MEASUREMENT_ID}`] = true;
  if (scopedGa4Tag) state[`ga-disable-${scopedGa4Tag}`] = disabled;
}

function pageFields(key: string) {
  return {
    page_path: key,
    page_location: safeLocation(window.location.href),
    page_title: publicPages[key],
    ...referringSource(document.referrer),
  };
}

export function initializeAnalytics() {
  if (typeof window === "undefined") return;
  const tag = scopedGa4Tag;
  const key = pageKey(new URL(window.location.href).pathname);
  const active = Boolean(tag && key && consent() === "granted");
  setTagDisabled(!active);
  if (!active || !tag || !key) { lastPage = ""; return; }
  if (initialized) return;
  window.dataLayer ??= [];
  window.gtag ??= function () {
    // eslint-disable-next-line prefer-rest-params -- Google's bootstrap protocol.
    window.dataLayer?.push(arguments);
  };
  window.gtag("consent", "default", { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
  window.gtag("consent", "update", { analytics_storage: "granted" });
  window.gtag("js", new Date());
  window.gtag("config", tag, {
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    cookie_flags: "SameSite=Lax;Secure",
    ...pageFields(key),
  });
  initialized = true;
}

export function trackEvent(name: EventName, _params: EventParams = {}) {
  if (firstPartyEnabled && typeof window !== "undefined" && firstPartyBook(window.location.pathname)) {
    if (name === "book_checkout_click" || name === "begin_checkout") return trackFirstPartyEvent("book_checkout");
  }
  if (name !== "page_view" || !initialized || !scopedGa4Tag || consent() !== "granted") return false;
  const key = pageKey(new URL(window.location.href).pathname);
  if (!key || typeof window.gtag !== "function") return false;
  window.gtag("event", "page_view", { ...pageFields(key), send_to: scopedGa4Tag });
  return true;
}

export function trackEventBeforeNavigation(_name: EventName, _params: EventParams, navigate: () => void) {
  navigate();
  return false;
}

export function trackFirstPartyEvent(event: FirstPartyEvent) {
  return firstPartyConsentGranted() && sendFirstParty(event, window.location.pathname);
}

export function firstPartyConsentGranted() {
  return firstPartyEnabled && typeof window !== "undefined" && statisticsPreference() === "granted";
}

export function pageView(pathname: string) {
  if (firstPartyEnabled) {
    if (!isPublicStatisticsPath(pathname) || !firstPartyConsentGranted()) {
      lastFirstPartyPage = "";
      if (!firstPartyConsentGranted()) clearVisitActivity();
    } else if (pathname !== lastFirstPartyPage) {
      lastFirstPartyPage = pathname;
      recordSiteView(pathname);
      if (firstPartyBook(pathname)) trackFirstPartyEvent("book_view");
    }
    return;
  }
  const key = pageKey(pathname);
  if (key && key !== lastPage && trackEvent("page_view")) lastPage = key;
}

export function clearLegacyStatistics() {
  if (typeof window === "undefined") return;
  for (const storage of ["localStorage", "sessionStorage"] as const) {
    try {
      const target = window[storage];
      target.removeItem("rv_analytics_consent_v1");
      for (let index = target.length - 1; index >= 0; index--) {
        const key = target.key(index);
        if (key?.startsWith(ATTEMPT_PREFIX)) target.removeItem(key);
      }
    } catch { /* Browser storage can be unavailable. */ }
  }
  const host = window.location.hostname;
  for (const cookie of document.cookie.split(";")) {
    const name = cookie.split("=")[0].trim();
    if (!/^_ga(?:_|$)|^_gcl_|^_gac_/.test(name)) continue;
    for (const domain of ["", host, "." + host, "." + host.split(".").slice(-2).join(".")]) {
      document.cookie = `${name}=; Max-Age=0; path=/${domain ? `; domain=${domain}` : ""}`;
    }
  }
}

export function setConsent(value: "granted" | "denied") {
  memoryConsent = value;
  try { localStorage.setItem(CONSENT_KEY, value); } catch { /* Apply the current-page choice. */ }
  if (value === "denied") {
    setTagDisabled(true);
    lastPage = "";
    lastFirstPartyPage = "";
    if (firstPartyEnabled) clearVisitActivity();
    clearLegacyStatistics();
  } else if (initialized && consent() === "granted") {
    setTagDisabled(false);
    window.gtag?.("consent", "update", { analytics_storage: "granted" });
  }
  window.dispatchEvent(new Event(CONSENT_EVENT));
}
