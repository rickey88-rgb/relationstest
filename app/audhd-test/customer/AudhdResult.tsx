"use client";

import Link from "next/link";
import type { Ref } from "react";
import PaywallCheckoutCTA from "../../_components/PaywallCheckoutCTA";
import NpfPreviewCard from "../../_components/NpfPreviewCard";
import type { npfPreview } from "../../_lib/npfPreview";
import { marketText, norwegian, type Market } from "../../_content/market";
import { calculateDimensions, calculatePrimaryIndices, determineMainProfile, PRICE_SEK } from "../test/scoring";
import { audhdCustomer } from "./config";
import ReportImage from "./ReportImage";
import styles from "./customer.module.css";

export function audhdFreeSummary(answers: number[], market: Market) {
  const t = (swedish: string, bokmal: string) => marketText(market, swedish, bokmal);
  const dimensions = calculateDimensions(answers);
  const { adhdIndex, autismIndex } = calculatePrimaryIndices(dimensions);
  const indicator = determineMainProfile(adhdIndex, autismIndex, dimensions, market);
  const strongest = Math.max(adhdIndex, autismIndex);
  const summary = strongest === 0
    ? t("I frågorna om ADHD- och autismrelaterade drag valde du de lägsta svarsalternativen. Självskattningen visar liten igenkänning i de erfarenheter som frågorna beskriver.", "I spørsmålene om ADHD- og autismerelaterte trekk valgte du de laveste svaralternativene. Det tyder på at du i liten grad kjenner deg igjen i erfaringene spørsmålene beskriver.")
    : adhdIndex >= 50 && autismIndex >= 50
    ? t("Du känner igen dig i flera erfarenheter inom båda frågeområdena. Det gemensamma mönstret säger något om vilka situationer som kan vara värda att titta närmare på.", "Du kjenner deg igjen i flere erfaringer fra begge spørsmålsområdene. Mønsteret kan hjelpe deg å se hvilke situasjoner det er verdt å utforske videre.")
    : strongest >= 50
      ? t("Du känner igen dig oftare i erfarenheterna från det ena frågeområdet. Helhetsbilden visar var dina svar samlas tydligast.", "Du kjenner deg oftere igjen i erfaringene fra det ene spørsmålsområdet. Helhetsbildet viser hvor svarene dine samler seg tydeligst.")
      : t("Du känner igen dig i delar av det frågorna beskriver. Dina svar bildar ett svagare mönster över de två frågeområdena som helhet.", "Du kjenner deg igjen i noe av det spørsmålene beskriver. Sett under ett danner svarene dine et svakere mønster på tvers av de to områdene.");
  return { indicator, summary };
}

export function AudhdFreeResult({ report, market, resultRef, heading }: {
  report: ReturnType<typeof audhdFreeSummary> | ReturnType<typeof npfPreview>;
  market: Market;
  resultRef: Ref<HTMLElement>;
  heading?: Ref<HTMLHeadingElement>;
}) {
  const t = (sv: string, nb: string) => marketText(market, sv, nb);
  if ("observation" in report) return <NpfPreviewCard preview={report} market={market} resultRef={resultRef} heading={heading} />;
  return <section data-flow="free-result" data-nosnippet ref={resultRef} aria-labelledby="result-heading" className="mt-8 space-y-4 rounded-2xl border border-[#CFD9E7] bg-white p-5 leading-7 text-[#0B192C] sm:p-7">
    <h2 id="result-heading" ref={heading} tabIndex={-1} className="text-2xl font-semibold outline-none sm:text-3xl">{t("Ditt kostnadsfria resultat", "Ditt gratisresultat")}</h2>
    <div className={styles.resultMarker}><p className={styles.eyebrow}>{t("Övergripande svarsmönster", "Overordnet svarmønster")}</p><strong>{report.indicator}</strong></div>
    <p>{report.summary}</p>
    <p className="text-sm leading-6 text-neutral-700">{t("Indikatorn sammanfattar hur ofta du känner igen erfarenheterna i frågorna om ADHD- och autismrelaterade drag. Resultatet är en självskattning och kan inte användas för diagnos.", "Indikatoren oppsummerer hvor ofte du kjenner deg igjen i spørsmålene om ADHD- og autismerelaterte trekk. Resultatet er en egenvurdering og kan ikke brukes til å stille en diagnose.")}</p>
  </section>;
}

export function AudhdPremiumOffer({ market, offerRef, checkout, pending, unavailable, preview }: {
  market: Market;
  offerRef: Ref<HTMLElement>;
  checkout: () => void;
  pending: boolean;
  unavailable: boolean;
  preview: boolean;
}) {
  const t = (sv: string, nb: string) => marketText(market, sv, nb);
  const price = t(`${PRICE_SEK} SEK`, `${norwegian.reportPrice} NOK`);
  const routes = audhdCustomer(market);
  return <section data-flow="premium-offer" aria-labelledby="premium-heading" ref={offerRef} className={styles.offer} aria-busy={pending}>
    <header className={styles.offerHeader}>
      <p className={styles.eyebrow}>{t("AuDHD · Personlig premiumrapport", "AuDHD · Personlig premiumrapport")}</p>
      <h2 id="premium-heading">{t("Upptäck hela din personliga neuroprofil", "Oppdag hele din personlige nevroprofil")}</h2>
      <p>{t("Förstå hur dina individuella svar hänger samman, var olika behov kan krocka och vilka strategier som kan passa dig.", "Forstå hvordan svarene dine henger sammen, hvor ulike behov kan kollidere, og hvilke strategier som kan passe deg.")}</p>
    </header>
    <div className={styles.offerBody}>
      <ul>
        <li>{t("Övergripande svarsmönster och personlig tolkning", "Overordnet svarmønster og personlig tolkning")}</li>
        <li>{t("Din neurosignatur, neurokarta, dubbelprofil och åtta individuella delresultat", "Din nevrosignatur, ditt nevrokart, dobbelprofilen og åtte individuelle delresultater")}</li>
        <li>{t("Interaktionskarta, sensorisk profil, maskering och vardagspåverkan", "Interaksjonskart, sanseprofil, maskering og påvirkning på hverdagen")}</li>
        <li>{t("Kombinationsanalyser och strategier med koppling till dina svar", "Kombinasjonsanalyser og strategier med kobling til svarene dine")}</li>
        <li>{t("Interaktiv digital rapport och nedladdningsbar PDF", "Interaktiv digital rapport og nedlastbar PDF")}</li>
      </ul>
      <div className={styles.offerPrice}><strong>{price}</strong><span>{t("Engångsbetalning · Ingen prenumeration · Tillgång direkt", "Engangsbetaling · Uten abonnement · Tilgang med én gang")}</span></div>
      {preview ? <p>{t("Köp är avstängt i förhandsvisningen.", "Kjøp er slått av i forhåndsvisningen.")}</p> : <>
        {market === "no" && <p className="mb-3 text-sm text-[#B8C9DF]"><Link href="/no/kjopsvilkar">Kjøpsvilkår</Link> · Prisen inkluderer eventuell mva.</p>}
        <PaywallCheckoutCTA onClick={checkout} pending={pending} label={pending ? t("Öppnar betalningen…", "Åpner betaling…") : t(`Lås upp min neuroprofil · ${price}`, `Lås opp nevroprofilen min · ${price}`)} trustText={t("Säker betalning via Stripe", "Sikker betaling via Stripe")} />
      </>}
      {unavailable && <p className="mt-4 rounded-xl bg-[#f7e5cd] p-3 text-[#563923]" role="alert">{t("Köpet kunde inte starta. Ditt resultat finns kvar i den här webbläsaren.", "Kjøpet kunne ikke starte. Resultatet ditt er fortsatt tilgjengelig i denne nettleseren.")}</p>}
      <p className="mt-4 text-sm"><Link href={routes.demo}>{t("Utforska exempelrapporterna", "Utforsk eksempelrapportene")} ↗</Link></p>
    </div>
    <figure>
      <div className={styles.offerMedia}>
        <span><ReportImage market={market} name="signatur" alt={t("Neurosignatur för en fiktiv profil", "Nevrosignatur for en fiktiv profil")} /></span>
        <span><ReportImage market={market} name="karta" alt={t("Neurokarta med åtta delområden för en fiktiv profil", "Nevrokart med åtte delområder for en fiktiv profil")} /></span>
      </div>
      <figcaption className="px-4 py-3 text-center text-xs text-[#B8C9DF]">{t("Exempel från den fiktiva profilen Struktur och variation", "Eksempel fra den fiktive profilen Struktur og variasjon")}</figcaption>
    </figure>
  </section>;
}
