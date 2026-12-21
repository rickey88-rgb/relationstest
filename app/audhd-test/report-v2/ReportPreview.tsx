import Link from "next/link";
import { notFound } from "next/navigation";
import type { Market } from "../../_content/market";
import AudhdReportV2 from "./AudhdReportV2";
import { copy } from "./copy";
import { audhdExamples, examplePresentation } from "./examples";
import styles from "./preview.module.css";

type PageQuery = Promise<{ example?: string; view?: string }>;

export async function ReportPreview({ query, market }: { query: PageQuery; market: Market }) {
  if (process.env.NODE_ENV !== "development") notFound();
  const { example, view } = await query;
  const selected = (example === undefined ? audhdExamples[2] : audhdExamples.find(item => item.slug === example));
  if (!selected) notFound();
  const text = copy[market];
  const compact = view === "mobile";
  const report = examplePresentation(selected, market);
  const currentPath = market === "no" ? "/no/audhd-test/dev-rapport" : "/audhd-test/dev-rapport";
  const target = (slug: string, mobile: boolean, language = market) => ({
    pathname: language === market ? currentPath : language === "no" ? "/no/audhd-test/dev-rapport" : "/audhd-test/dev-rapport",
    query: { example: slug, ...(mobile ? { view: "mobile" } : {}) },
  });

  return <main className={styles.preview} lang={report.locale}>
    <div className={styles.tools}>
      <nav aria-label={text.examples}>
        {audhdExamples.map(profile => <Link key={profile.slug} href={target(profile.slug, compact)}
          aria-current={profile.slug === selected.slug ? "page" : undefined}>{profile.name[market === "no" ? 1 : 0]}</Link>)}
      </nav>
      <nav aria-label={text.preview}>
        <Link aria-current={!compact ? "page" : undefined} href={target(selected.slug, false)}>{text.desktop}</Link>
        <Link aria-current={compact ? "page" : undefined} href={target(selected.slug, true)}>{text.mobile}</Link>
      </nav>
      <nav aria-label={text.language}>
        <Link hrefLang="sv-SE" lang="sv-SE" aria-current={market === "sv" ? "page" : undefined} href={target(selected.slug, compact, "sv")}>Svenska</Link>
        <Link hrefLang="nb-NO" lang="nb-NO" aria-current={market === "no" ? "page" : undefined} href={target(selected.slug, compact, "no")}>Bokmål</Link>
      </nav>
    </div>
    <AudhdReportV2 key={selected.slug + market} report={report} compact={compact} />
  </main>;
}
