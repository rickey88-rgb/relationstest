import { GA_MEASUREMENT_ID } from "./config";
import { npfLocalPreview } from "../_content/npfLocalPreview";
import { clearVisitActivity, firstPartyEnabled, isPublicStatisticsPath, recordSiteView } from "./firstParty";

export const CONSENT_KEY = "rv_internal_analytics_consent_v4";
export const PRODUCT_CONSENT_KEY = "rv_internal_product_statistics_v2";
export const CONSENT_EVENT = "rv:analytics-consent";
export const SETTINGS_EVENT = "rv:analytics-settings";
const legacySiteChoice = "rv_internal_analytics_consent_v3";
const legacyProductChoice = "rv_internal_test_statistics_v1";
const legacyAttemptPrefix = "rv_analytics_attempt_v1:";
export type Consent = "granted" | "denied" | "unknown";

type CoreEventName = "page_view" | "landing_view" | "book_landing_view" | "book_checkout_click" | "test_start" | "test_progress" | "test_complete" | "teaser_view" | "analysis_view" | "result_view" | "paywall_view" | "begin_checkout" | "purchase" | "cross_sell_view" | "cross_sell_click" | "related_guide_click" | "guide_to_test_click" | "quickcheck_start" | "quickcheck_complete" | "quickcheck_analysis_view" | "quickcheck_result_view" | "quickcheck_recommendation_view" | "quickcheck_specialist_test_click" | "quickcheck_share_click" | "quickcheck_share_success" | "healthy_relationship_test_start" | "healthy_relationship_test_complete" | "healthy_relationship_analysis_view" | "healthy_relationship_result_view" | "healthy_relationship_recommendation_view" | "healthy_relationship_specialist_click" | "healthy_relationship_share_click" | "healthy_relationship_share_success";
export type EventName = CoreEventName | "npf_landing_click" | "book_preview_click" | "book_recommendation_click" | "newsletter_form_view" | "newsletter_signup_submit" | "newsletter_signup_success" | "newsletter_signup_confirmed" | "tool_view" | "tool_start" | "tool_complete" | "tool_share" | "tool_copy_link" | "tool_copy_html" | "tool_copy_description" | "tool_schedule_create" | "tool_template_select" | "tool_routine_start" | "tool_routine_complete" | "tool_schedule_timer_start" | "tool_pdf_export" | "tool_print" | "weekly_book_view" | "weekly_book_click";
export type EcommerceItem = { item_id: string; item_name: string; price: number; quantity: number };
export type EventParams = Record<string, string | number | boolean | EcommerceItem[] | undefined>;

let memoryConsent: Consent | undefined;
let memoryProductConsent: Consent | undefined;
let lastFirstPartyPage = "";

function storedChoice(key: string, previousKey: string, fallback: Consent = "unknown"): Consent {
  try {
    const saved = localStorage.getItem(key);
    if (saved === "granted" || saved === "denied") return saved;
    return localStorage.getItem(previousKey) === "denied" ? "denied" : "unknown";
  } catch { return fallback; }
}

export function statisticsPreference(): Consent {
  if (!firstPartyEnabled || npfLocalPreview || typeof window === "undefined") return "denied";
  return storedChoice(CONSENT_KEY, legacySiteChoice, memoryConsent);
}

export function productStatisticsPreference(): Consent {
  if (!firstPartyEnabled || npfLocalPreview || typeof window === "undefined") return "denied";
  return storedChoice(PRODUCT_CONSENT_KEY, legacyProductChoice, memoryProductConsent);
}

export function setProductStatisticsConsent(value: "granted" | "denied") {
  memoryProductConsent = value;
  try {
    localStorage.setItem(PRODUCT_CONSENT_KEY, value);
    if (value === "denied") localStorage.setItem(legacyProductChoice, value);
  } catch { /* Apply the current-page choice. */ }
  window.dispatchEvent(new Event(CONSENT_EVENT));
}

// Compatibility for legacy UI instrumentation. The neutral server transport
// and the consented aggregate counters have their own bounded input contracts.
export function trackEvent(_name: EventName, _params?: EventParams) { return false; }

export function pageView(pathname: string) {
  if (!isPublicStatisticsPath(pathname) || statisticsPreference() !== "granted") {
    lastFirstPartyPage = "";
    return;
  }
  if (pathname === lastFirstPartyPage) return;
  lastFirstPartyPage = pathname;
  recordSiteView(pathname);
}

export function clearLegacyStatistics() {
  if (typeof window === "undefined") return;
  (window as unknown as Record<string, unknown>)[`ga-disable-${GA_MEASUREMENT_ID}`] = true;
  for (const storage of ["localStorage", "sessionStorage"] as const) {
    try {
      const target = window[storage];
      target.removeItem("rv_analytics_consent_v1");
      target.removeItem("rv_analytics_consent_v2");
      for (let index = target.length - 1; index >= 0; index--) {
        const key = target.key(index);
        if (key?.startsWith(legacyAttemptPrefix)) target.removeItem(key);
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
  try {
    localStorage.setItem(CONSENT_KEY, value);
    if (value === "denied") localStorage.setItem(legacySiteChoice, value);
  } catch { /* Apply the current-page choice. */ }
  if (value === "denied") {
    lastFirstPartyPage = "";
    clearVisitActivity();
    clearLegacyStatistics();
  }
  window.dispatchEvent(new Event(CONSENT_EVENT));
}
