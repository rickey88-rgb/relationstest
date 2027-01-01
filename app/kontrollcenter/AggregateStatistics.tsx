"use client";

import { personaQuickSources, type ProductMetric } from "../_analytics/firstParty";
import { dateShift, inPeriod, type Period, type ProductWeek, type Report } from "./report";
import styles from "./controlcenter.module.css";

const number = new Intl.NumberFormat("sv-SE");
const percent = new Intl.NumberFormat("sv-SE", { style: "percent", maximumFractionDigits: 1 });
const display = (value: number | null) => value === null ? "–" : number.format(value);
const headings = [
  ["product_landing_view", "Landningar"], ["test_start", "Teststarter"],
  ["test_progress_25", "25 %"], ["test_progress_50", "50 %"], ["test_progress_75", "75 %"],
  ["test_complete", "Slutföranden"],
  ["free_result_view", "Gratisresultat"], ["premium_offer_view", "Premiumerbjudanden"],
  ["paywall_view", "Betalväggar"], ["test_checkout", "Kassasteg"],
] as const;
const trafficLabels = {
  landing: { home_sv: "Svensk startsida", home_no: "Norsk startsida", book_index: "Boköversikten",
    book_pages: "Boksidor", tools: "Gratisverktyg", other_public: "Övriga publika sidor", unknown: "Okänd landning" },
  channel: { paid_search: "Betald sök", organic_search: "Organisk sök", social: "Sociala medier",
    google_organic: "Google Organic", google_ads: "Google Ads", tiktok_organic: "TikTok Organic",
    tiktok_promote: "TikTok Promote", instagram: "Instagram", facebook: "Facebook", direct: "Direkt, märkt inkommande länk",
    email: "E-post", referral: "Hänvisande webbplats", unknown: "Okänd källa" },
};

function indicator(weeks: Map<string, Partial<Record<ProductMetric, number>>>, numerator: ProductMetric, denominator: ProductMetric, complement = false) {
  let top = 0;
  let bottom = 0;
  for (const stages of weeks.values()) {
    if (stages[numerator] === undefined || stages[denominator] === undefined) continue;
    if (stages[numerator] > stages[denominator]) return "–";
    top += stages[numerator];
    bottom += stages[denominator];
  }
  if (bottom < 20 || top > bottom) return "–";
  const count = complement ? bottom - top : top;
  return `${percent.format(count / bottom)} (${number.format(count)}/${number.format(bottom)})`;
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
    weeks,
    unfinished: indicator(weeks, "test_complete", "test_start", true),
    test: indicator(weeks, "test_checkout", "test_start"),
    paywall: indicator(weeks, "test_checkout", "paywall_view"),
    premium: indicator(weeks, "test_checkout", "premium_offer_view") };
}

export function AggregateTraffic({ report }: { report: Report }) {
  const data = report.siteStatistics;
  const present = data?.firstDay;
  const aggregate = (period: Period, dimension?: "landing" | "channel" | "campaign", category?: string) => {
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
  const unknownShare = (period: Period, visits: number | undefined) => {
    const unknown = aggregate(period, "channel", "unknown") as number | null;
    return visits && unknown !== null ? `Minst ${percent.format(unknown / visits)}` : "–";
  };
  const campaignKeys = [...new Set(data?.traffic.filter(row => row.dimension === "campaign"
    && (inPeriod(row.day, report.period) || inPeriod(row.day, report.comparison))).map(row => row.category))].sort();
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
          <tr><th scope="row">Flikbesök</th><td>{display(current?.visits ?? null)}</td><td>{display(previous?.visits ?? null)}</td><td>{delta(current?.visits, previous?.visits)}</td></tr>
          <tr><th scope="row">Andel med okänd källa</th><td>{unknownShare(report.period, current?.visits)}</td><td>{unknownShare(report.comparison, previous?.visits)}</td><td>–</td></tr></tbody>
      </table></div>
      <p className={styles.note}>Mätning från {present}. Första dagen och dagens datum kan vara ofullständiga. Ett nytt flikbesök kan börja efter 30 minuters mätinaktivitet. Samma person kan stå för flera flikbesök. Avböjd eller blockerad statistik saknas.</p>
      {(["channel", "landing"] as const).map(dimension => <div key={dimension} className={styles.scrollTable}><table>
        <thead><tr><th>{dimension === "channel" ? "Trafikkälla" : "Landningssida eller sidgrupp"}</th><th>Vald period</th><th>Jämförelse</th></tr></thead>
        <tbody>{Object.entries(trafficLabels[dimension]).map(([category, label]) => <tr key={category}><th scope="row">{label}</th>
          <td>{display(aggregate(report.period, dimension, category) as number | null)}</td>
          <td>{display(aggregate(report.comparison, dimension, category) as number | null)}</td></tr>)}</tbody>
      </table></div>)}
    <div className={styles.scrollTable}><table><thead><tr><th>Godkänd kampanjkod</th><th>Vald period</th><th>Jämförelse</th></tr></thead>
      <tbody>{campaignKeys.map(key => <tr key={key}><th scope="row">{key}</th>
        <td>{display(aggregate(report.period, "campaign", key) as number | null)}</td>
        <td>{display(aggregate(report.comparison, "campaign", key) as number | null)}</td></tr>)}</tbody>
    </table></div>
    {!campaignKeys.length && <p className={styles.note}>Inga kampanjgrupper når visningsgränsen inom perioderna.</p>}
    <p className={styles.note}>En dags grupp visas från fem flikbesök för trafikkällor och tio för godkända kampanjkoder. Ett streck visar saknat eller skyddat underlag. Flikbesök utan känd källa redovisas som okända när gruppen når visningsgränsen.</p>
    </>}
  </section>;
}

export function AggregateTests({ report }: { report: Report }) {
  const rows = report.productStatistics;
  const products = Object.entries(report.products).filter(([, product]) => product.type === "test");
  const books = Object.entries(report.products).filter(([, product]) => product.type === "book");
  return <section className={styles.panel} aria-labelledby="aggregate-tests">
    <div className={styles.sectionHeading}><div><h2 id="aggregate-tests">Test, resultat och köpsteg per produkt</h2>
      <p>Vald period och jämförelse visas på varsin rad per produkt.</p></div></div>
    {!rows?.length && <p className={styles.empty}>{rows === null ? "Teststatistiken är tillfälligt otillgänglig." : "Teststegen visas när minst tio händelser per steg och produkt har samlats under en hel avslutad vecka inom perioden."}</p>}
    <div className={styles.scrollTable}><table><thead><tr><th scope="col">Produkt</th><th scope="col">Period</th>
      {headings.map(([metric, label]) => <th scope="col" key={metric}>{label}</th>)}
      <th scope="col">Slutförande</th><th scope="col">Ej slutfört</th><th scope="col">Test till kassa</th><th scope="col">Betalvägg till kassa</th><th scope="col">Premium till kassa</th><th scope="col">Verifierade köp</th>
    </tr></thead><tbody>
      {products.flatMap(([key, product]) => ([["Vald period", report.period], ["Jämförelse", report.comparison]] as const).map(([label, period]) => {
        const stats = productPeriod(report, rows ?? [], key, period);
        return <tr key={key + label}><th scope="row">{product.name}</th><td>{label}</td>
          {headings.map(([metric]) => <td key={metric}>{display(stats.counts.get(metric) ?? null)}</td>)}
          <td>{stats.complete}</td><td>{stats.unfinished}</td><td>{stats.test}</td><td>{stats.paywall}</td><td>{stats.premium}</td><td>{display(stats.verified)}</td></tr>;
      }))}
    </tbody></table></div>
    <p className={styles.note}>Slutförande är uppmätta slutföranden per uppmätt start. Ej slutfört är skillnaden mellan starter och slutföranden, delad med starter. Andelarna jämför räknare från avslutade veckor där båda stegen når visningsgränsen och nämnaren är minst 20 sammanlagt. Händelser kan komma från olika personer eller veckor.</p>
    <h3>Från snabbtest till Persona</h3>
    <div className={styles.scrollTable}><table><thead><tr>
      <th>Snabbtest</th><th>Period</th><th>Landningar</th><th>Starter</th><th>Gratisresultat</th>
      <th>Till Persona</th><th>Persona startat</th><th>Persona slutfört</th><th>Öppnad kassa</th>
    </tr></thead><tbody>
      {personaQuickSources.flatMap(source => ([["Vald period", report.period], ["Jämförelse", report.comparison]] as const).map(([label, period]) => {
        const quick = productPeriod(report, rows ?? [], source.quiz, period).counts;
        const persona = productPeriod(report, rows ?? [], source.referral, period).counts;
        return <tr key={source.quiz + label}><th scope="row">{source.name}</th><td>{label}</td>
          {[quick.get("product_landing_view"), quick.get("test_start"), quick.get("test_complete"),
            persona.get("product_landing_view"), persona.get("test_start"), persona.get("test_complete"), persona.get("test_checkout")]
            .map((count, index) => <td key={index}>{display(count ?? null)}</td>)}</tr>;
      }))}
    </tbody></table></div>
    <p className={styles.note}>Direkta övergångar med samtycke i samma flik. Personas steg ingår redan i totalsiffrorna ovan. Omladdning eller besök på en annan sida avslutar uppföljningen. Verifierade köp redovisas enbart för hela produkten.</p>
    <h3>Böcker</h3>
    <div className={styles.scrollTable}><table><thead><tr><th>Produkt</th><th>Period</th><th>Landningar</th><th>Köpklick</th><th>Kassasteg</th><th>Verifierade köp</th></tr></thead>
      <tbody>{books.flatMap(([key, product]) => ([["Vald period", report.period], ["Jämförelse", report.comparison]] as const).map(([label, period]) => {
        const stats = productPeriod(report, rows ?? [], key, period);
        return <tr key={key + label}><th scope="row">{product.name}</th><td>{label}</td>
          <td>{display(stats.counts.get("product_landing_view") ?? null)}</td>
          <td>{key === "adhd_playbook" ? display(stats.counts.get("book_buy_click") ?? null) : "–"}</td>
          <td>{display(stats.counts.get("book_checkout_start") ?? null)}</td>
          <td>{display(stats.verified)}</td></tr>;
      }))}</tbody></table></div>
    <p className={styles.note}>Köpen är verifierade i betalningsjournalen för hela den valda perioden. De kan omfatta besök utan statistiksamtycke. En köpandel, intäkt per besök och individuell köpattribution kan därför inte räknas fram med detta underlag.</p>
  </section>;
}

export function Iq2VersionStatistics({report}:{report:Report}){
  if(report.iq2VersionSales===undefined)return null;
  const rows=report.productStatistics??[],sales=report.iq2VersionSales;
  const metrics=[...headings.filter(([key])=>key!=="free_result_view"&&key!=="premium_offer_view"),["iq2_qualified","Kvalificerade resultat"] as const];
  return <section className={styles.panel}><div className={styles.sectionHeading}><div><h2>IQ 2.0 – separat versionsstatistik</h2><p>IQ-testets sammanlagda historik behålls i huvudtabellerna. Här visas endast den nya produkten.</p></div></div><div className={styles.scrollTable}><table><thead><tr><th>Period</th>{metrics.map(([key,label])=><th key={key}>{label}</th>)}<th>Ej slutförda (indikator)</th><th>Verifierade köp</th><th>Bruttointäkt</th><th>Köp per start (indikator)</th><th>Intäkt per start (indikator)</th></tr></thead><tbody>{([ ["Vald period",report.period],["Jämförelse",report.comparison]] as const).map(([label,period])=>{
    const stats=productPeriod(report,rows,"iq2_test",period),selected=sales?.filter(r=>inPeriod(r.day,period));
    const orders=selected?.reduce((sum,r)=>sum+r.orders,0)??null,gross=selected?.reduce((sum,r)=>sum+r.gross,0)??null,starts=stats.counts.get("test_start")??null;
    const covered=selected?.filter(r=>[...stats.weeks].some(([week,stages])=>stages.test_start!==undefined&&r.day>=week&&r.day<=dateShift(week,6)));
    const matchedOrders=covered?.reduce((sum,r)=>sum+r.orders,0)??null,matchedGross=covered?.reduce((sum,r)=>sum+r.gross,0)??null;
    return <tr key={label}><th>{label}</th>{metrics.map(([key])=><td key={key}>{display(stats.counts.get(key)??null)}</td>)}<td>{stats.unfinished}</td><td>{display(orders)}</td><td>{gross===null?"–":number.format(gross/100)+" kr"}</td><td>{matchedOrders!==null&&starts&&starts>=20&&matchedOrders<=starts?percent.format(matchedOrders/starts):"–"}</td><td>{matchedGross!==null&&starts&&starts>=20?number.format(matchedGross/100/starts)+" kr":"–"}</td></tr>;
  })}</tbody></table></div><p className={styles.note}>Köp och bruttointäkt avser hela perioden. Indikatorerna jämför endast avslutade veckor med synliga startsiffror. Starter kräver statistiksamtycke, medan köpen räknas oberoende av samtycke. Underlaget ger ingen exakt kundkonvertering eller intäkt per faktisk teststart.</p></section>;
}
