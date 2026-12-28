import Image from "next/image";
import Link from "next/link";
import NpfLandingLink from "../../_components/NpfLandingLink";
import NpfStartArrow from "../../_components/NpfStartArrow";
import { marketText, norwegian, type Market } from "../../_content/market";
import { PRICE_SEK } from "../test/scoring";
import { audhdCustomer, audhdExampleUrl } from "./config";
import ReportImage from "./ReportImage";
import styles from "./customer.module.css";

const exhibits = [
  ["signatur", "Neurosignaturen", "Åtta svarsmönster tar form i en egen signatur.", "Nevrosignaturen", "Åtte svarmønstre tar form i din egen signatur."],
  ["karta", "Neurokartan", "Se hur de åtta delområdena fördelar sig och vilka som framträder mest i dina svar.", "Nevrokartet", "Se hvordan de åtte delområdene fordeler seg, og hvilke som trer tydeligst fram."],
  ["dubbelprofil", "Dubbelprofilen", "Följ dina ADHD- och autismrelaterade svar sida vid sida, från index till delområde.", "Dobbelprofilen", "Se ADHD- og autismerelaterte svar side om side, fra indeks til delområde."],
  ["friktion", "Interaktionskartan", "Se vilka behov du upplever drar åt olika håll och vilka svar som beskriver krockarna.", "Interaksjonskartet", "Se hvilke behov du opplever trekker i ulike retninger, og hvilke svar som beskriver kollisjonene."],
  ["sensorik", "Sensoriska profilen", "Jämför hur ofta olika sinnesintryck blir påtagliga och när du behöver återhämtning.", "Sanseprofilen", "Sammenlign hvor ofte ulike sanseinntrykk blir merkbare, og når du trenger å hente deg inn."],
  ["maskering", "Maskeringsprofilen", "Se hur ofta du förbereder dig, anpassar ditt uttryck och behöver vila efteråt.", "Maskeringsprofilen", "Se hvor ofte du forbereder deg, tilpasser uttrykket ditt og trenger hvile etterpå."],
  ["strategi", "Strategikartan", "Utgå från ett mönster i dina svar, välj något konkret att prova och följ upp vad som händer.", "Strategikartet", "Ta utgangspunkt i et mønster i svarene dine, prøv et konkret grep og følg med på hva som skjer."],
] as const;

export default function AudhdLanding({ market }: { market: Market }) {
  const t = (sv: string, nb: string) => marketText(market, sv, nb);
  const routes = audhdCustomer(market);
  const example = audhdExampleUrl(market, "struktur-och-variation");
  const price = t(`${PRICE_SEK} SEK`, `${norwegian.reportPrice} NOK`);
  return <div className={styles.product}>
    <section className={styles.hero} aria-labelledby="test-title">
      <div className={styles.heroText}>
        <p className={styles.eyebrow}>{t("Nästa generations NPF-tester", "Neste generasjons NPF-tester")}</p>
        <h1 id="test-title">{t("AuDHD-test för vuxna", "AuDHD-test for voksne")}</h1>
        <p className={styles.heroPromise}>{t("Kan du ha både ADHD och autism?", "Kan du ha både ADHD og autisme?")}</p>
        <p>{t("Undrar du om du har drag av både ADHD och autism? Gör vårt omfattande AuDHD-test och upptäck hur dessa drag samspelar hos dig. Få en personlig neuroprofil och en djupare förståelse för dina styrkor, utmaningar och inre krockar.", "Lurer du på om du har trekk knyttet til både ADHD og autisme? Ta vår omfattende AuDHD-test og oppdag hvordan disse trekkene virker sammen hos deg. Få en personlig nevroprofil og en dypere forståelse av styrkene dine, utfordringene dine og indre konflikter.")}</p>
        <div className={styles.actions}>
          <NpfLandingLink className={styles.primary} source={routes.landing} action="test_start" href={routes.test}>{t("Starta testet", "Start testen")} <NpfStartArrow /></NpfLandingLink>
          <NpfLandingLink className={styles.secondary} source={routes.landing} action="why_relationsvarning" href={routes.demo}>{t("Inte övertygad?", "Ikke overbevist?")} <span aria-hidden="true">→</span></NpfLandingLink>
        </div>
        <small>{t(`För vuxna · 48 huvudfrågor + 6 följdfrågor · Kostnadsfri personlig förhandsvisning · Fullständig rapport ${price} (engångsköp)`, `For voksne · 48 hovedspørsmål + 6 oppfølgingsspørsmål · Gratis personlig forhåndsvisning · Fullstendig rapport ${price} (engangskjøp)`)}</small>
      </div>
      <Link href={example} prefetch={false} className={styles.heroArt} aria-label={t("Öppna exempelrapporten Struktur och variation", "Åpne eksempelrapporten Struktur og variasjon")}>
        <div className={styles.heroGraphic}><ReportImage market={market} name="signatur" alt={t("Koncentriska former i grönt, lila och korall bildar profilens neurosignatur", "Konsentriske former i grønt, lilla og korall danner profilens nevrosignatur")} eager /></div>
        <div className={styles.artLabel}><span>{t("Ur exempelrapporten", "Fra eksempelrapporten")}</span><strong>{t("Struktur och variation", "Struktur og variasjon")} <span aria-hidden="true">↗</span></strong></div>
      </Link>
    </section>
    <section className={styles.proof} aria-labelledby="audhd-depth">
      <h2 id="audhd-depth">{t("Från hur du svarar till vad du kan göra.", "Fra det du svarer til det du kan gjøre.")}</h2>
      <dl>
        <div><dt>48 + 6</dt><dd>{t("Huvudfrågor och följdfrågor ger både delresultat och sammanhang om din vardag.", "Hovedspørsmål og oppfølgingsspørsmål gir delresultater og setter erfaringene dine i sammenheng.")}</dd></div>
        <div><dt>8</dt><dd>{t("Delområden visar hur dina svar fördelar sig, från uppmärksamhet till vardagspåverkan.", "Delområder viser hvordan svarene fordeler seg, fra oppmerksomhet til påvirkning på hverdagen.")}</dd></div>
        <div><dt>{t("Samspel", "Samspill")}</dt><dd>{t("Rapportmotorn kopplar samman relevanta svar så att du kan se återkommande mönster och prova anpassade strategier.", "Rapportmotoren kobler sammen relevante svar, slik at du kan se mønstre og prøve tilpassede strategier.")}</dd></div>
      </dl>
    </section>
    <section id="rapport" className={styles.gallery} aria-labelledby="profile-title">
      <div className={styles.sectionIntro}>
        <h2 id="profile-title">{t("Upptäck din neuroprofil", "Oppdag nevroprofilen din")}</h2>
        <p>{t("Sju sätt att läsa samma berättelse. Figurerna här kommer från den fiktiva profilen Struktur och variation.", "Sju måter å lese samme profil på. Figurene her kommer fra den fiktive profilen Struktur og variasjon.")}</p>
      </div>
      {exhibits.map(([name, svTitle, svCopy, noTitle, noCopy]) => <figure key={name} className={styles.exhibit} data-figure={name}>
        <ReportImage market={market} name={name} alt={t(svTitle + " för den fiktiva profilen Struktur och variation", noTitle + " for den fiktive profilen Struktur og variasjon")} />
        <figcaption><h3>{t(svTitle, noTitle)}</h3><p>{t(svCopy, noCopy)}</p></figcaption>
      </figure>)}
    </section>
    <section className={styles.reportFeature} aria-labelledby="audhd-report-title">
      <div>
        <h2 id="audhd-report-title">{t("Din personliga rapport", "Din personlige rapport")}</h2>
        <p>{t("Utforska kartorna, öppna fördjupningar och följ en insikt tillbaka till svaren den bygger på. Ladda sedan ned den formgivna PDF-rapporten för att läsa i lugn och ro eller ta med till ett samtal.", "Utforsk kartene, åpne fordypninger og se hvilke svar som ligger bak en innsikt. Last ned PDF-rapporten når du vil lese i ro og mak eller ta den med til en samtale.")}</p>
        <p className={styles.reportTerms}>{t("Digital rapport och PDF", "Digital rapport og PDF")} <span>·</span> {price} <span>·</span> {t("Engångsbetalning", "Engangsbetaling")}</p>
        <div className={styles.actions}>
          <NpfLandingLink className={styles.primary} source={routes.landing} action="report_example" href={example}>{t("Bläddra i exempelrapporten", "Utforsk eksempelrapporten")} <span aria-hidden="true">↗</span></NpfLandingLink>
          <Link className={styles.secondary} href={routes.test}>{t("Starta testet", "Start testen")}</Link>
        </div>
      </div>
      <ReportPages market={market} href={example} />
    </section>
  </div>;
}

export function ReportPages({ market, href }: { market: Market; href: string }) {
  const captions = marketText(market, ["Omslag", "Neurokarta", "Interaktionskarta"], ["Omslag", "Nevrokart", "Interaksjonskart"]);
  return <Link className={styles.pageStack} href={href} prefetch={false} aria-label={marketText(market, "Öppna hela den fiktiva exempelrapporten", "Åpne hele den fiktive eksempelrapporten")}>
    {["interactions", "map", "cover"].map((item, index) => <Image src={`/audhd-report-preview/${market}-${item}.jpg`} key={item} width={683} height={965} loading="lazy" fetchPriority="low" sizes="(max-width: 700px) 140px, 218px" alt={captions[2 - index]} />)}
  </Link>;
}
