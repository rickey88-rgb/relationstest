import { conversionConsentVersion, conversionIdPattern, conversionPilotEnabled, conversionStudyDays } from "./conversionPilot";
import { visitAttribution } from "./firstParty";

const storageKey = "rv_conversion_sandbox_v1";
const lifetime = conversionStudyDays * 86_400_000;
const retention = 17 * 86_400_000;
type Choice = { browser: string; created: number; withdrawn?: true };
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
    return choice && conversionIdPattern.test(choice.browser) && Number.isFinite(choice.created) ? choice : null;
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

export function conversionBrowser() {
  const choice = stored();
  return choice && !choice.withdrawn && choice.browser !== withdrawnBrowser
    && Date.now() >= choice.created && Date.now() - choice.created < lifetime ? choice.browser : undefined;
}

export async function grantConversion() {
  if (!conversionPilotEnabled || typeof crypto?.randomUUID !== "function" || stored()?.withdrawn || pendingWithdrawal) return false;
  if (conversionBrowser()) return true;
  const browser = crypto.randomUUID();
  const current = new URL(location.href);
  const navigation = performance.getEntriesByType("navigation")[0];
  const knownLanding = current.pathname === "/no" && navigation?.name === current.href;
  const { channel } = visitAttribution(current, document.referrer, knownLanding);
  if (!store({ browser, created: Date.now() })) return false;
  const registration = send(browser, "enroll", { channel });
  queue = registration.then(() => {});
  const enrolled = await registration;
  if (!enrolled) await withdrawConversion();
  return enrolled && conversionBrowser() === browser;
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

export function recordConversionStage(event: "land" | "start" | "complete" | "paywall") {
  const browser = conversionBrowser();
  if (!browser) return;
  const id = browser + event;
  if (recorded.has(id)) return;
  recorded.add(id);
  queue = queue.then(async () => {
    if (conversionBrowser() !== browser || !await send(browser, event)) recorded.delete(id);
  });
}

export function recordConversionCheckout(browser: string | undefined, proof: unknown) {
  if (browser && typeof proof === "string" && conversionBrowser() === browser) void send(browser, "checkout", { proof });
}
