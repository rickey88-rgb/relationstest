import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { marketText, norwegian, type Market } from "../../_content/market";
import { PRICE_SEK } from "../test/scoring";
import { audhdCustomer, audhdLocalCheckout } from "./config";
import styles from "./customer.module.css";

export default async function AudhdLocalCheckout({ market }: { market: Market }) {
  if (!audhdLocalCheckout) notFound();
  const host = (await headers()).get("host") ?? "";
  if (!/^(?:127\.0\.0\.1|localhost|\[::1\])(?::\d+)?$/.test(host)) notFound();
  const routes = audhdCustomer(market);
  const t = (swedish: string, bokmal: string) => marketText(market, swedish, bokmal);
  return <main className={`${styles.demo} px-4 sm:px-6`}>
    <section className={styles.demoHeader}>
      <nav><Link href={`${routes.test}?checkout=cancelled`}>← {t("Tillbaka till resultatet", "Tilbake til resultatet")}</Link></nav>
      <p className={styles.eyebrow}>{t("Lokal testkassa", "Lokal testkasse")}</p>
      <h1>{t("Simulerad engångsbetalning", "Simulert engangsbetaling")}</h1>
      <p>{t(`AuDHD-rapport · ${PRICE_SEK} SEK. Ingen debitering görs.`, `AuDHD-rapport · ${norwegian.reportPrice} NOK. Det trekkes ingen penger.`)}</p>
      <form className={styles.actions} action={`/api/audhd-dev-checkout?confirm=1&market=${market}`} method="post">
        <button type="submit" className={styles.primary}>{t("Bekräfta testbetalning", "Bekreft testbetaling")} ↗</button>
      </form>
    </section>
  </main>;
}
