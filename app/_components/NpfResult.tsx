import Link from "next/link";
import type { ReactNode, Ref } from "react";
import PaywallCheckoutCTA from "./PaywallCheckoutCTA";
import { marketText, type Market } from "../_content/market";

export type ResultScore = { label: string; value: number; level?: string };

export function NpfScores({ scores, market = "sv", featured = false }: {
  scores: readonly ResultScore[];
  market?: Market;
  featured?: boolean;
}) {
  const format = new Intl.NumberFormat(marketText(market, "sv-SE", "nb-NO"), { maximumFractionDigits: 1 });
  return <dl className={featured ? "grid gap-3 sm:grid-cols-2" : "grid gap-x-6 gap-y-4 sm:grid-cols-2"}>
    {scores.map(({ label, value, level }) => <div key={label} className={featured ? "rounded-xl bg-[#E4EFEA] p-4" : "min-w-0"}>
      <div className="grid grid-cols-[1fr_auto] items-baseline gap-x-3">
        <dt className="text-sm font-semibold leading-5">{label}</dt>
        <dd className="shrink-0 text-sm font-semibold tabular-nums">{format.format(value)} / 100</dd>
        <dd className="col-span-2 mt-2 h-2 overflow-hidden rounded-full bg-[#D5E0DB]" aria-hidden="true">
          <span className="block h-full rounded-full bg-[#27666A]" style={{ width: `${value}%` }} />
        </dd>
        {level && <dd className="col-span-2 mt-2 text-sm first-letter:uppercase">{level}</dd>}
      </div>
    </div>)}
  </dl>;
}

export function NpfResult({ heading, resultRef, market = "sv", children }: {
  heading?: Ref<HTMLHeadingElement>;
  resultRef: Ref<HTMLElement>;
  market?: Market;
  children: ReactNode;
}) {
  return <section data-flow="free-result" data-nosnippet aria-labelledby="result-heading" ref={resultRef} className="mt-8 space-y-5 rounded-2xl border border-[#D5E0DB] bg-white p-5 leading-7 text-[#202124] sm:p-7">
    <h2 id="result-heading" ref={heading} tabIndex={-1} className="text-2xl font-semibold outline-none sm:text-3xl">
      {marketText(market, "Ditt kostnadsfria resultat", "Det gratis resultatet ditt")}
    </h2>
    {children}
    <p className="rounded-xl bg-neutral-100 p-4 text-sm leading-6">
      <strong>{marketText(market, "Självtestet är inte diagnostiskt.", "Selvtesten kan ikke gi en diagnose.")}</strong>{" "}
      {marketText(market, "Poängen beskriver dina egna svar på en skala från 0 till 100. De kan varken bekräfta eller utesluta en diagnos.", "Skårene beskriver dine egne svar på en skala fra 0 til 100. De kan verken bekrefte eller utelukke en diagnose.")}
    </p>
  </section>;
}

export function NpfPremiumOffer({ market = "sv", price, benefits, offerRef, checkout, unavailable, preview = false }: {
  market?: Market;
  price: string;
  benefits: readonly string[];
  offerRef: Ref<HTMLElement>;
  checkout: () => void;
  unavailable: boolean;
  preview?: boolean;
}) {
  return <section data-flow="premium-offer" aria-labelledby="premium-heading" ref={offerRef} className="mt-8 space-y-4 rounded-2xl bg-[#202124] p-5 leading-7 text-white sm:p-7">
    <h2 id="premium-heading" className="text-2xl font-semibold">Personlig premiumrapport</h2>
    <p>{marketText(market, "Vill du gå vidare kan du köpa en fördjupning av ditt gratisresultat.", "Hvis du vil gå videre, kan du kjøpe en fordypning av gratisresultatet ditt.")}</p>
    <ul className="list-disc space-y-1 pl-5 text-neutral-100">
      {benefits.map(benefit => <li key={benefit}>{benefit}</li>)}
    </ul>
    <p className="font-semibold">{price}</p>
    {preview ? <p>{marketText(market, "Köp är avstängt i förhandsvisningen.", "Kjøp er slått av i forhåndsvisningen.")}</p> : <>
      {market === "no" && <p className="text-sm">Se <Link className="underline" href="/no/kjopsvilkar">kjøpsvilkårene</Link> før du fortsetter til betaling.</p>}
      <PaywallCheckoutCTA onClick={checkout} label={marketText(market, "Köp premiumrapporten", "Kjøp premiumrapporten")} trustText={marketText(market, "Engångsbetalning · Ingen prenumeration", "Engangsbetaling · Uten abonnement")} />
    </>}
    {unavailable && <p role="alert">{marketText(market, "Köpet kunde inte starta. Ditt resultat finns kvar i den här webbläsaren.", "Kjøpet kunne ikke starte. Resultatet ditt er fortsatt tilgjengelig i denne nettleseren.")}</p>}
  </section>;
}
