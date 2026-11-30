export const firstPartyEnabled = process.env.NEXT_PUBLIC_RV_FIRST_PARTY_ANALYTICS === "1";
export const firstPartyConsentVersion = "internal-v1";

export const firstPartyEvents = [
  "public_view", "book_view", "book_checkout", "test_start", "test_complete", "test_checkout",
] as const;
export type FirstPartyEvent = typeof firstPartyEvents[number];

const publicRoutes = new Set(["/", "/bocker", "/no", "/no/audhd-test"]);
const bookRoutes = new Set([
  "/adhd-deluxe", "/audhd-bok", "/autism-bok", "/du-tanker-sonder-dig-sjalv",
  "/lite-autism-har-val-ingen-dott-av", "/nar-du-borjar-tvivla-pa-dig-sjalv", "/no/hjernen-i-kryssild",
]);

export function firstPartyPage(path: string) {
  return publicRoutes.has(path.replace(/\/$/, "") || "/");
}

export function firstPartyBook(path: string) {
  return bookRoutes.has(path.replace(/\/$/, ""));
}

export function sendFirstParty(event: FirstPartyEvent, path: string) {
  const market = path === "/no" || path.startsWith("/no/") ? "no" : "sv";
  try {
    void fetch("/api/intern-statistik", {
      method: "POST",
      body: JSON.stringify({ event, market }),
      headers: { "Content-Type": "application/json", "X-RV-Statistics-Consent": firstPartyConsentVersion },
      credentials: "omit",
      referrerPolicy: "no-referrer",
      redirect: "error",
      keepalive: true,
      cache: "no-store",
    }).catch(() => {});
    return true;
  } catch {
    return false;
  }
}
