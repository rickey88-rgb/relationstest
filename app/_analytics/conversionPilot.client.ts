import { conversionConsentVersion, conversionIdPattern, conversionPilotEnabled, conversionStudies, conversionStudyDays, isConversionStudy, swedishPilotConsentVersion, type ConversionStudyId } from "./conversionPilot";
import { visitAttribution } from "./firstParty";

const storageKey = "rv_conversion_sandbox_v2";
const lifetime = conversionStudyDays * 86_400_000;
const retention = 17 * 86_400_000;
type Choice = { browser: string; created: number; study: ConversionStudyId; until?: number; withdrawn?: true };
let queue = Promise.resolve();
let pendingWithdrawal: Choice | null = null;
let withdrawnBrowser: string | null = null;
const recorded = new Set<string>();

function stored(): Choice | null {
  if (!conversionPilotEnabled) return null;
  try {
    const choice = JSON.parse(localStorage.getItem(storageKey) ?? "null") as Choice | null;
    if (choice && Date.now() - choice.created >= retention) {
      localStorage.removeItem(storageKey);
      return null;
    }
    return choice && conversionIdPattern.test(choice.browser) && Number.isFinite(choice.created) && isConversionStudy(choice.study) ? choice : null;
  } catch { return null; }
}

function store(choice: Choice) {
  try { localStorage.setItem(storageKey, JSON.stringify(choice)); return true; }
  catch { return false; }
}

async function send(browser: string, event: string, extra = {}) {
  try {
    const response = await fetch("/api/intern-konvertering", {
      method: "POST", cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer", redirect: "error", keepalive: true,
      headers: { "Content-Type": "application/json", "X-RV-Conversion": conversionConsentVersion },
      body: JSON.stringify({ event, browser, ...extra }),
    });
    return response.status === 204;
  } catch { return false; }
}

export function conversionBrowser(product: string) {
  const choice = stored();
  const now = Date.now();
  return choice && conversionStudies[choice.study].product === product && !choice.withdrawn && choice.browser !== withdrawnBrowser
    && now >= choice.created && now - choice.created < lifetime
    && (choice.study !== "sv-audhd-v1" || (typeof choice.until === "number" && now < choice.until)) ? choice.browser : undefined;
}

export function canWithdrawConversion(product: string) {
  const choice = stored();
  return Boolean(choice && conversionStudies[choice.study].product === product && !choice.withdrawn);
}

export async function grantConversion(study: ConversionStudyId, adult = false, window: { from: number; until: number } | null = null) {
  const choice = stored();
  if (!conversionPilotEnabled || typeof crypto?.randomUUID !== "function" || choice?.withdrawn || pendingWithdrawal) return false;
  const now = Date.now();
  const swedish = study === "sv-audhd-v1";
  if (swedish && (!adult || !window || now < window.from || now >= window.until)) return false;
  const { product, publicPath, landing } = conversionStudies[study];
  if (conversionBrowser(product)) return true;
  if (choice && choice.study !== study && !await withdrawConversion()) return false;
  const browser = crypto.randomUUID();
  const current = new URL(location.href);
  const navigation = performance.getEntriesByType("navigation")[0];
  if (current.pathname !== publicPath && current.pathname !== landing) return false;
  const knownLanding = current.pathname === publicPath && navigation?.name === current.href;
  const { channel } = visitAttribution(current, document.referrer, knownLanding);
  if (!store({ browser, created: now, study, until: window?.until })) return false;
  const registration = send(browser, "enroll", { channel, ...(swedish ? { adult: true, terms: swedishPilotConsentVersion } : {}) });
  queue = registration.then(() => {});
  const enrolled = await registration;
  if (!enrolled) await withdrawConversion();
  return enrolled && conversionBrowser(product) === browser;
}

export async function withdrawConversion() {
  if (!conversionPilotEnabled) return false;
  const choice = pendingWithdrawal ?? stored();
  if (!choice) return true;
  withdrawnBrowser = choice.browser;
  pendingWithdrawal = { ...choice, withdrawn: true };
  if (!store(pendingWithdrawal)) {
    try { localStorage.removeItem(storageKey); } catch { /* The in-memory choice still stops events. */ }
  }
  recorded.clear();
  const removed = await send(choice.browser, "withdraw");
  if (removed && stored()?.browser === choice.browser && stored()?.withdrawn) {
    try { localStorage.removeItem(storageKey); } catch { /* The withdrawn value remains inactive. */ }
  }
  if (removed && pendingWithdrawal?.browser === choice.browser) pendingWithdrawal = null;
  return removed;
}

export function retryConversionWithdrawal() {
  if (pendingWithdrawal || stored()?.withdrawn) void withdrawConversion();
}

export function recordConversionStage(product: string, event: "land" | "start" | "complete" | "paywall") {
  const browser = conversionBrowser(product);
  if (!browser) return;
  const id = browser + event;
  if (recorded.has(id)) return;
  recorded.add(id);
  queue = queue.then(async () => {
    if (conversionBrowser(product) !== browser || !await send(browser, event)) recorded.delete(id);
  });
}

export async function recordConversionCheckout(product: string, browser: string | undefined, proof: unknown) {
  if (!browser || typeof proof !== "string" || conversionBrowser(product) !== browser) return;
  const submit = queue.then(() => conversionBrowser(product) === browser && send(browser, "checkout", { proof }));
  let timer: ReturnType<typeof setTimeout> | undefined;
  try { await Promise.race([submit, new Promise(resolve => { timer = setTimeout(resolve, 600); })]); }
  finally { clearTimeout(timer); }
}
