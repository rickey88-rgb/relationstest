import Link from "next/link";
import { notFound } from "next/navigation";
import { marketText, type Market } from "../../_content/market";
import AudhdReportV2 from "../report-v2/AudhdReportV2";
import { audhdExamples, examplePresentation } from "../report-v2/examples";
import AudhdDemo from "./AudhdDemo";
import { audhdCustomer, audhdExampleSlug } from "./config";
import styles from "./customer.module.css";

export default function AudhdDemoPage({ market, profile }: { market: Market; profile?: string }) {
  const routes = audhdCustomer(market);
  const t = (sv: string, nb: string) => marketText(market, sv, nb);
  const samples = audhdExamples.map(example => {
    const report = examplePresentation(example, market);
    return { ...report, example: { slug: example.slug, name: example.name[market === "no" ? 1 : 0] } };
  });
  const selected = profile === undefined ? undefined : samples.find(sample => sample.example.slug === audhdExampleSlug(market, profile));
  if (profile !== undefined && !selected) notFound();
  return <main className={`${styles.demo} px-4 sm:px-6`}>
    {selected ? <>
      <nav aria-label={t("Exempelrapport", "Eksempelrapport")} className={styles.actions}>
        <Link href={routes.demo} className={styles.secondary}>← {t("Till metodvisningen", "Til metodevisningen")}</Link>
        <Link href={routes.test} className={styles.primary}>{t("Starta gratis test", "Start gratis test")} ↗</Link>
      </nav>
      <AudhdReportV2 key={selected.example.slug} report={selected} />
    </> : <AudhdDemo market={market} profiles={samples} />}
  </main>;
}
