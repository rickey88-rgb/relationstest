import { ga4ConsentVersion, ga4NeutralClientPattern, ga4NeutralPages, type Ga4NeutralMode } from "./ga4Neutral";
import { visitAttribution } from "./firstParty";

export const ga4ChoiceKey = (mode: Ga4NeutralMode) => `rv_${ga4ConsentVersion(mode)}`;
const quiet = 30 * 60_000;
let suppressed = false;
let lastView: { client: string; page: string } | undefined;

export function ga4NeutralGranted(mode: Ga4NeutralMode = "sandbox") {
  try {
    const granted = !suppressed && localStorage.getItem(ga4ChoiceKey(mode)) === "granted";
    if (!granted) clearGa4NeutralSession(mode);
    return granted;
  }
  catch { return false; }
}

export function setGa4NeutralChoice(allow: boolean, mode: Ga4NeutralMode = "sandbox") {
  if (!allow) suppressed = true;
  try {
    localStorage.setItem(ga4ChoiceKey(mode), allow ? "granted" : "denied");
    suppressed = !allow;
    if (!allow) clearGa4NeutralSession(mode);
  } catch { /* Without functional storage this traffic is omitted. */ }
}

export function clearGa4NeutralSession(mode: Ga4NeutralMode) {
  lastView = undefined;
  try { sessionStorage.removeItem(ga4ChoiceKey(mode) + "_session"); } catch { /* Optional storage. */ }
}

// Called only after a full second of visible time on an allowlisted page.
export function recordGa4NeutralPage(path: string, mode: Ga4NeutralMode = "sandbox") {
  if (!ga4NeutralGranted(mode) || !Object.hasOwn(ga4NeutralPages, path) || document.visibilityState !== "visible") return;
  try {
    const url = new URL(location.href);
    if (url.pathname !== path) return;
    const now = Date.now();
    const page = ga4NeutralPages[path as keyof typeof ga4NeutralPages];
    const navigation = performance.getEntriesByType("navigation")[0];
    const { channel } = visitAttribution(url, document.referrer, navigation?.name === url.href);
    const sessionKey = ga4ChoiceKey(mode) + "_session";
    const stored = JSON.parse(sessionStorage.getItem(sessionKey) ?? "null") as
      { client: string; last: number } | null;
    const active = stored && ga4NeutralClientPattern.test(stored.client) && Number.isFinite(stored.last)
      && now >= stored.last && now - stored.last < quiet;
    const random = crypto.getRandomValues(new Uint32Array(1))[0] + 1;
    const session = active ? stored : { client: Math.floor(now / 1000) + "." + random, last: now };
    if (lastView?.client === session.client && lastView.page === page) return;
    session.last = now;
    sessionStorage.setItem(sessionKey, JSON.stringify(session));
    lastView = { client: session.client, page };
    void fetch("/api/besoksstatistik-ga4", {
      method: "POST", cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer", redirect: "error", keepalive: true,
      headers: { "Content-Type": "application/json", "X-RV-External-Statistics": ga4ConsentVersion(mode) },
      body: JSON.stringify({ client: session.client, page, channel }),
    }).catch(() => {});
  } catch { /* Optional reporting. */ }
}
