import type { Market } from "../../_content/market";

export const audhdCustomer = (market: Market) => {
  const landing = market === "no" ? "/no/audhd-test" : "/audhd-test";
  return { landing, test: landing + "/test", demo: landing + (market === "no" ? "/eksempel" : "/exempel"), market } as const;
};

const norwegianSlugs: Readonly<Record<string, string>> = {
  "fokus-och-tempo": "fokus-og-tempo",
  "intryck-och-aterhamtning": "inntrykk-og-restitusjon",
  "struktur-och-variation": "struktur-og-variasjon",
};

export function audhdExampleUrl(market: Market, slug: string) {
  const path = market === "no" ? norwegianSlugs[slug] : slug;
  return audhdCustomer(market).demo + "?profil=" + encodeURIComponent(path);
}

export function audhdExampleSlug(market: Market, slug: string) {
  return market === "no" ? Object.keys(norwegianSlugs).find(key => norwegianSlugs[key] === slug) : slug;
}

export const audhdExampleImage = (market: Market, figure: string) => `/api/audhd-exempel/${figure}?market=${market}`;
export const audhdLocalCheckout = process.env.NODE_ENV === "development" && process.env.NEXT_PUBLIC_AUDHD_LOCAL_CHECKOUT === "true";
