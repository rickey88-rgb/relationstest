import { ga4NeutralClientPattern, ga4NeutralConsentVersion, ga4NeutralPages } from "./ga4Neutral";
import { visitAttribution } from "./firstParty";

const choiceKey = "rv_ga4_neutral_sandbox_v1";
const sessionKey = choiceKey + "_session";
const quiet = 30 * 60_000;
let suppressed = false;

export function ga4NeutralGranted() {
  try { return !suppressed && localStorage.getItem(choiceKey) === "granted"; }
  catch { return false; }
}

export function setGa4NeutralChoice(allow: boolean) {
  if (!allow) suppressed = true;
  try {
    localStorage.setItem(choiceKey, allow ? "granted" : "denied");
    suppressed = !allow;
    if (!allow) sessionStorage.removeItem(sessionKey);
  } catch { /* Without functional storage this traffic is omitted. */ }
}

export function recordGa4NeutralPage(path: string) {
  if (!ga4NeutralGranted() || !Object.hasOwn(ga4NeutralPages, path)) return;
  try {
    const url = new URL(location.href);
    if (url.pathname !== path) return;
    const now = Date.now();
    const page = ga4NeutralPages[path as keyof typeof ga4NeutralPages];
    const navigation = performance.getEntriesByType("navigation")[0];
    const { channel } = visitAttribution(url, document.referrer, navigation?.name === url.href);
    const stored = JSON.parse(sessionStorage.getItem(sessionKey) ?? "null") as
      { client: string; last: number; pages: string[] } | null;
    const active = stored && ga4NeutralClientPattern.test(stored.client) && Array.isArray(stored.pages) && now - stored.last < quiet;
    const random = crypto.getRandomValues(new Uint32Array(2));
    const session = active ? stored : { client: (random[0] + 1) + "." + (random[1] + 1), last: now, pages: [] };
    const seen = session.pages.includes(page);
    session.last = now;
    if (!seen) session.pages.push(page);
    sessionStorage.setItem(sessionKey, JSON.stringify(session));
    if (seen) return;
    void fetch("/api/besoksstatistik-ga4", {
      method: "POST", cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer", redirect: "error", keepalive: true,
      headers: { "Content-Type": "application/json", "X-RV-External-Statistics": ga4NeutralConsentVersion },
      body: JSON.stringify({ client: session.client, page, channel }),
    }).catch(() => {});
  } catch { /* Optional reporting. */ }
}
