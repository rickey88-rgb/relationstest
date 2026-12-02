"use client";

import type { ProductMetric } from "../_analytics/firstParty";
import { dateShift, inPeriod, type Period, type ProductWeek, type Report } from "./report";
import styles from "./controlcenter.module.css";

const number = new Intl.NumberFormat("sv-SE");
const percent = new Intl.NumberFormat("sv-SE", { style: "percent", maximumFractionDigits: 1 });
const display = (value: number | null) => value === null ? "–" : number.format(value);
const headings = [
  ["test_start", "Teststarter"], ["test_complete", "Slutföranden"],
  ["paywall_view", "Betalväggar"], ["test_checkout", "Kassasteg"],
] as const;
const trafficLabels = {
  landing: { home_sv: "Svensk startsida", home_no: "Norsk startsida", book_index: "Boköversikten",
    book_pages: "Boksidor", tools: "Gratisverktyg", other_public: "Övriga publika sidor", unknown: "Okänd landning" },
  channel: { paid_search: "Betald sök", organic_search: "Organisk sök", social: "Sociala medier",
    email: "E-post", referral: "Hänvisande webbplats", unknown: "Direkt eller okänd" },
};

function indicator(weeks: Map<string, Partial<Record<ProductMetric, number>>>, numerator: ProductMetric, denominator: ProductMetric) {
  let top = 0;
  let bottom = 0;
  for (const stages of weeks.values()) {
    if (stages[numerator] === undefined || stages[denominator] === undefined) continue;
    if (stages[numerator] > stages[denominator]) return "–";
    top += stages[numerator];
    bottom += stages[denominator];
  }
  return bottom >= 20 && top <= bottom ? `${percent.format(top / bottom)} (${number.format(top)}/${number.format(bottom)})` : "–";
}

function productPeriod(report: Report, rows: ProductWeek[], product: string, period: Period) {
  const weeks = new Map<string, Partial<Record<ProductMetric, number>>>();
  const counts = new Map<ProductMetric, number>();
  for (const row of rows) {
    if (row.product !== product || row.week < period.from || dateShift(row.week, 6) > period.to) continue;
    const stages = weeks.get(row.week) ?? {};
    stages[row.metric] = row.total;
    weeks.set(row.week, stages);
    counts.set(row.metric, (counts.get(row.metric) ?? 0) + row.total);
  }
  const verified = report.firstDay && period.from >= report.firstDay
    ? report.sales.reduce((sum, row) => sum + (row.product === product && inPeriod(row.day, period) ? row.orders : 0), 0)
    : null;
  return { counts, verified, complete: indicator(weeks, "test_complete", "test_start"),
    test: indicator(weeks, "test_checkout", "test_start"), paywall: indicator(weeks, "test_checkout", "paywall_view") };
}

export function AggregateTraffic({ report }: { report: Report }) {
  const data = report.siteStatistics;
  const present = data?.firstDay;
  const aggregate = (period: Period, dimension?: "landing" | "channel", category?: string) => {
    if (!data || !present || period.to < present) return null;
    if (dimension) {
      const rows = data.traffic.filter(row => row.dimension === dimension && row.category === category && inPeriod(row.day, period));
      return rows.length ? rows.reduce((sum, row) => sum + row.visits, 0) : null;
    }
    return data.days.filter(row => inPeriod(row.day, period))
      .reduce((sum, row) => ({ views: sum.views + row.views, visits: sum.visits + row.visits }), { views: 0, visits: 0 });
  };
  const current = aggregate(report.period) as { views: number; visits: number } | null;
  const previous = aggregate(report.comparison) as { views: number; visits: number } | null;
  const delta = (value: number | undefined, before: number | undefined) => present && report.period.from > present
    && report.comparison.from > present && report.period.to !== report.today && report.comparison.to !== report.today
    && value !== undefined && before && before > 0 ? percent.format((value - before) / before) : "–";

  return <section className={styles.panel} aria-labelledby="aggregate-traffic">
    <div className={styles.sectionHeading}><div><h2 id="aggregate-traffic">Besök på webbplatsen</h2>
      <p>Samtyckt trafik på publika sidor i Sverige och Norge</p></div></div>
    {!data && <p className={styles.empty}>Besöksstatistiken är tillfälligt otillgänglig.</p>}
    {data && !present && <p className={styles.empty}>Väntar på de första samtyckta besöken.</p>}
    {present && <>
      <div className={styles.scrollTable}><table><thead><tr><th>Mått</th><th>Vald period</th><th>Jämförelse</th><th>Förändring</th></tr></thead>
        <tbody><tr><th scope="row">Sidvisningar</th><td>{display(current?.views ?? null)}</td><td>{display(previous?.views ?? null)}</td><td>{delta(current?.views, previous?.views)}</td></tr>
          <tr><th scope="row">Flikbesök</th><td>{display(current?.visits ?? null)}</td><td>{display(previous?.visits ?? null)}</td><td>{delta(current?.visits, previous?.visits)}</td></tr></tbody>
      </table></div>
      <p className={styles.note}>Mätning från {present}. Första dagen och dagens datum kan vara ofullständiga. Ett nytt flikbesök kan börja efter 30 minuters mätinaktivitet. Samma person kan stå för flera flikbesök. Avböjd eller blockerad statistik saknas.</p>
      {(["channel", "landing"] as const).map(dimension => <div key={dimension} className={styles.scrollTable}><table>
        <thead><tr><th>{dimension === "channel" ? "Trafikkälla" : "Landningssida eller sidgrupp"}</th><th>Vald period</th><th>Jämförelse</th></tr></thead>
        <tbody>{Object.entries(trafficLabels[dimension]).map(([category, label]) => <tr key={category}><th scope="row">{label}</th>
          <td>{display(aggregate(report.period, dimension, category) as number | null)}</td>
          <td>{display(aggregate(report.comparison, dimension, category) as number | null)}</td></tr>)}</tbody>
      </table></div>)}
      <p className={styles.note}>Trafikkällor bygger på tillgängliga kanalmarkörer. En dags grupp med färre än fem flikbesök utelämnas. Därför kan raderna summera till färre än totalen. Ett streck visar saknat eller skyddat underlag.</p>
    </>}
  </section>;
}

export function AggregateTests({ report }: { report: Report }) {
  const rows = report.productStatistics;
  const products = Object.entries(report.products).filter(([, product]) => product.type === "test");
  return <section className={styles.panel} aria-labelledby="aggregate-tests">
    <div className={styles.sectionHeading}><div><h2 id="aggregate-tests">Test och betalvägg per produkt</h2>
      <p>Vald period och jämförelse visas på varsin rad per produkt.</p></div></div>
    {!rows?.length && <p className={styles.empty}>{rows === null ? "Teststatistiken är tillfälligt otillgänglig." : "Teststegen visas när minst tio händelser per steg och produkt har samlats under en hel avslutad vecka inom perioden."}</p>}
    <div className={styles.scrollTable}><table><thead><tr><th scope="col">Produkt</th><th scope="col">Period</th>
      {headings.map(([metric, label]) => <th scope="col" key={metric}>{label}</th>)}
      <th scope="col">Slutförandeindikator</th><th scope="col">Test till kassa</th><th scope="col">Betalvägg till kassa</th><th scope="col">Verifierade köp</th>
    </tr></thead><tbody>
      {products.flatMap(([key, product]) => ([["Vald period", report.period], ["Jämförelse", report.comparison]] as const).map(([label, period]) => {
        const stats = productPeriod(report, rows ?? [], key, period);
        return <tr key={key + label}><th scope="row">{product.name}</th><td>{label}</td>
          {headings.map(([metric]) => <td key={metric}>{display(stats.counts.get(metric) ?? null)}</td>)}
          <td>{stats.complete}</td><td>{stats.test}</td><td>{stats.paywall}</td><td>{display(stats.verified)}</td></tr>;
      }))}
    </tbody></table></div>
    <p className={styles.note}>Slutförandeindikatorn visar slutföranden per teststart. De två kassaindikatorerna visar kassasteg per teststart respektive visad betalvägg. Varje andel använder avslutade veckor där båda stegen kan visas och nämnaren är minst 20 sammanlagt. Omladdningar, återupptagna test och steg över en veckogräns kan påverka andelarna.</p>
    <p className={styles.note}>Köpen är verifierade i betalningsjournalen för hela den valda perioden. De kan omfatta besök utan statistiksamtycke. En köpandel, intäkt per besök och individuell köpattribution kan därför inte räknas fram med detta underlag.</p>
  </section>;
}
