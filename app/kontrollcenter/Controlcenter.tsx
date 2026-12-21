"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { directAuthClient } from "../_lib/testAccounts/directClient";
import { dateShift, inPeriod, periodLength, presets, stockholmDay, testSalesComparison, totals, type Period, type Preset, type RealtimeVisits, type Report, type ReportStatistics, type TestPriceVersion } from "./report";
import { conversionPeriod, conversionRateBasis, type ConversionRate, type ConversionWeek } from "./conversions";
import { conversionStudies } from "../_analytics/conversionPilot";
import { AggregateTests, AggregateTraffic, Iq2VersionStatistics } from "./AggregateStatistics";
import IqCalibration from "./IqCalibration";
import styles from "./controlcenter.module.css";

const numberFormat = new Intl.NumberFormat("sv-SE");
const dateFormat = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Stockholm", dateStyle: "medium", timeStyle: "short" });

function money(amount: number | null, currency: string) {
  if (amount === null) return "–";
  const format = new Intl.NumberFormat("sv-SE", { style: "currency", currency, currencyDisplay: "code" });
  return format.format(amount / 10 ** (format.resolvedOptions().maximumFractionDigits ?? 2));
}

function dates(period: Period) {
  return period.from === period.to ? period.from : `${period.from} – ${period.to}`;
}

type Result = { report?: Report; status?: number; error?: string };

async function requestControlcenter(params: URLSearchParams, signal: AbortSignal) {
  const session = (async () => {
    try { return (await directAuthClient().auth.getSession()).data.session?.access_token; }
    catch { return undefined; }
  })();
  const authDeadline = AbortSignal.any([signal, AbortSignal.timeout(5000)]);
  const token = await Promise.race([session, new Promise<undefined>(resolve => {
    if (authDeadline.aborted) resolve(undefined);
    else authDeadline.addEventListener("abort", () => resolve(undefined), { once: true });
  })]);
  return fetch(`/api/kontrollcenter?${params}`, {
    cache: "no-store", signal: AbortSignal.any([signal, AbortSignal.timeout(22_000)]),
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
}

async function requestReport(params: URLSearchParams, signal: AbortSignal): Promise<Result> {
  const response = await requestControlcenter(params, signal);
  const body = await response.json();
  return response.ok ? { report: body as Report } : { error: body.error, status: response.status };
}

function RealtimePanel() {
  const [snapshot, setSnapshot] = useState<RealtimeVisits | "unavailable" | null>(null);
  useEffect(() => {
    let active: AbortController | undefined;
    async function refresh() {
      if (document.visibilityState !== "visible" || active) return;
      const request = new AbortController();
      active = request;
      try {
        const reply = await requestControlcenter(new URLSearchParams({ view: "live" }), request.signal);
        const body = reply.ok ? await reply.json() as { live: RealtimeVisits | null } : null;
        if (!request.signal.aborted) setSnapshot(body?.live ?? "unavailable");
      } catch {
        if (!request.signal.aborted) setSnapshot("unavailable");
      } finally { active = undefined; }
    }
    void refresh();
    const timer = setInterval(() => void refresh(), 60_000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
      active?.abort();
    };
  }, []);
  const reading = snapshot && snapshot !== "unavailable" ? snapshot : null;
  return <section className={styles.panel} aria-labelledby="live-heading">
    <div className={styles.sectionHeading}><div>
      <h2 id="live-heading">Aktuell aktivitet</h2>
      <p>Samtyckt trafik på publika sidor. Svensk tid.</p>
    </div><span>Uppdateras varje minut</span></div>
    {reading ? <>
      <div className={styles.scrollTable}><table><thead><tr><th>Tidsfönster</th><th>Sidvisningar</th><th>Flikbesök</th></tr></thead>
        <tbody>{reading.windows.map(window => <tr key={window.minutes}><th scope="row">Senaste {window.minutes} min</th>
          <td>{window.minimumViews}–{window.minimumViews + 4}</td><td>{window.minimumVisits}–{window.minimumVisits + 4}</td></tr>)}</tbody>
      </table></div>
      <p className={styles.note}>Kontrollerat {dateFormat.format(new Date(reading.checkedAt))}. Minutvärden visas som intervall om fem.</p>
    </> : <p aria-live="polite">{snapshot === "unavailable" ? "Realtidsstatistiken är tillfälligt otillgänglig." : "Hämtar aktuell aktivitet…"}</p>}
  </section>;
}

function changeText(value: number | null, before: number | null) {
  if (value === null || before === null || before === 0) return "Ingen jämförbar förändring";
  const change = (value - before) / before;
  return new Intl.NumberFormat("sv-SE", { style: "percent", signDisplay: "exceptZero", maximumFractionDigits: 1 }).format(change) + " mot jämförelsen";
}

function SalesChart({ report, currency }: { report: Report; currency: string }) {
  const { period } = report;
  const length = periodLength(period);
  const grain = length > 90 ? "month" : length > 28 ? "week" : "day";
  const startKey = (day: string) => grain === "month" ? day.slice(0, 7)
    : grain === "week" ? dateShift(period.from, Math.floor((Date.parse(day) - Date.parse(period.from)) / 604_800_000) * 7) : day;
  const buckets = new Map<string, number>();
  for (let index = 0; index < length; index += grain === "week" ? 7 : 1) buckets.set(startKey(dateShift(period.from, index)), 0);
  for (const sale of report.sales) {
    if (sale.currency !== currency || !inPeriod(sale.day, period)) continue;
    const key = startKey(sale.day);
    buckets.set(key, (buckets.get(key) ?? 0) + sale.gross);
  }
  const series = Array.from(buckets);
  const visible = series.length > 48 ? series.slice(-48) : series;
  const max = Math.max(1, ...visible.map(([, value]) => value));
  return <section className={styles.panel} aria-labelledby="trend-heading">
    <div className={styles.sectionHeading}><div><h2 id="trend-heading">Intäktsutveckling</h2><p>Debiterat före återbetalningar · {currency}</p></div><span>{grain === "day" ? "Per dag" : grain === "week" ? "Per vecka" : "Per månad"}</span></div>
    {visible.length < series.length && <p className={styles.note}>Diagrammet visar de senaste 48 månaderna i intervallet. Alla värden finns i tabellen.</p>}
    <div className={styles.graph} aria-hidden="true" style={{ gridTemplateColumns: `repeat(${visible.length || 1}, minmax(0, 1fr))` }}>
      {visible.map(([day, value]) => <div className={styles.barSlot} key={day} title={`${day} · ${money(value, currency)}`}><div style={{ height: `${value / max * 100}%` }} className={styles.bar} /></div>)}
    </div>
    <div className={styles.axis} aria-hidden="true"><span>{visible[0]?.[0]}</span><span>{visible.at(-1)?.[0]}</span></div>
    <details className={styles.details}><summary>Visa diagramvärden</summary><div className={styles.scrollTable}>
      <table><thead><tr><th>Periodstart</th><th>Debiterat</th></tr></thead><tbody>{series.map(([day, value]) => <tr key={day}><td>{day}</td><td>{money(value, currency)}</td></tr>)}</tbody></table>
    </div></details>
  </section>;
}

const stepNames: Record<string, string> = {
  public_view: "Sidvisning", book_view: "Bokvisning", book_checkout: "Klick till bokköp",
  test_start: "Startat test", test_complete: "Slutfört test", test_checkout: "Klick till testköp",
};
const landingNames = { home_sv: "Svenska startsidan", home_no: "Norska startsidan", book_index: "Boköversikten", unknown: "Okänd" };
const channelNames = { paid_search: "Betald sök (taggad)", organic_search: "Organisk sök", social: "Sociala medier", email: "Mejl", referral: "Hänvisning", unknown: "Okänd" };
const rateFormat = new Intl.NumberFormat("sv-SE", { style: "percent", maximumFractionDigits: 1 });
const norwayProducts = new Set(["audhd_test_no", "hjernen_i_kryssild"]);

function ConversionPanel({ rows, report }: { rows: ConversionWeek[]; report: Report }) {
  const study = conversionStudies[report.conversionStudy ?? "no-audhd-v1"];
  const currency = study.currency.toUpperCase();
  const [selected, setSelected] = useState("");
  const [selectedPrior, setSelectedPrior] = useState("");
  const keyOf = (row: ConversionWeek) => row.offer + "/" + row.paywall;
  const versions = Array.from(new Map(rows.filter(row => row.channel === "all").map(row => [keyOf(row), row])).values());
  const variant = versions.find(row => keyOf(row) === selected) ?? versions[0];
  const offer = variant?.offer ?? study.offer;
  const paywall = variant?.paywall ?? study.paywall;
  const priorVariant = versions.find(row => keyOf(row) === selectedPrior);
  const compare = (channel: ConversionWeek["channel"] = "all") => ({
    current: conversionPeriod(rows, report.period, channel, offer, paywall),
    prior: conversionPeriod(rows, report.comparison, channel, priorVariant?.offer ?? offer, priorVariant?.paywall ?? paywall),
  });
  const { current, prior } = compare();
  const formatCount = (value: number | null) => value === null ? "Saknas" : numberFormat.format(value);
  const formatRate = (stats: typeof current, key: ConversionRate) => {
    const value = stats[key];
    const basis = conversionRateBasis(stats, key);
    if (value === null || !basis) return "Saknas";
    return <><strong>{rateFormat.format(value)}</strong><span className={styles.rateBasis}>
      {numberFormat.format(basis.numerator)} av {numberFormat.format(basis.denominator)}
    </span></>;
  };
  const formatMoney = (value: number | null) => value === null ? "Saknas" : money(value, currency);
  const revenuePerVisitor = (stats: typeof current) => stats.revenuePerVisitor === null ? "Saknas" : <>
    <strong>{formatMoney(stats.revenuePerVisitor)}</strong>
    <span className={styles.rateBasis}>{money(stats.gross, currency)} / {formatCount(stats.visits)} uppmätta besöksperioder</span>
  </>;
  const coverage = (weeks: string[]) => weeks.length ? weeks.map(week => dates({ from: week, to: dateShift(week, 6) })).join(", ") : "Inga redovisade veckor";
  const metrics = [
    { label: "Uppmätta besöksperioder", render: (stats: typeof current) => formatCount(stats.visits) },
    { label: "Total besökarkonvertering i piloturvalet", render: (stats: typeof current) => formatRate(stats, "visitorConversion") },
    { label: "Intäkt per uppmätt besöksperiod", render: revenuePerVisitor },
    { label: "Landningsbesök för testet", render: (stats: typeof current) => formatCount(stats.landings) },
    { label: "Teststarter", render: (stats: typeof current) => formatCount(stats.starts) },
    { label: "Slutförda tester", render: (stats: typeof current) => formatCount(stats.completions) },
    { label: "Visad betalvägg", render: (stats: typeof current) => formatCount(stats.paywalls) },
    { label: "Påbörjade checkouts", render: (stats: typeof current) => formatCount(stats.checkouts) },
    { label: "Verifierade och matchade testköp", render: (stats: typeof current) => formatCount(stats.orders) },
    { label: "Slutförandegrad", render: (stats: typeof current) => formatRate(stats, "completionRate") },
    { label: "Betalväggskonvertering", render: (stats: typeof current) => formatRate(stats, "paywallConversion") },
    { label: "Checkoutkonvertering", render: (stats: typeof current) => formatRate(stats, "checkoutConversion") },
    { label: "Total testkonvertering från landning", render: (stats: typeof current) => formatRate(stats, "landingConversion") },
    { label: "Intäkt per teststart", render: (stats: typeof current) => formatMoney(stats.revenuePerStart) },
    { label: "Intäkt per betalväggsvisning", render: (stats: typeof current) => formatMoney(stats.revenuePerPaywall) },
  ];
  const selectedSources = Array.from(new Set(rows.flatMap(row => row.channel !== "all"
    && ((row.offer === offer && row.paywall === paywall) || (priorVariant && keyOf(row) === keyOf(priorVariant)))
    ? [row.channel] : []))).sort();

  return <section className={styles.panel} aria-labelledby="conversion-heading">
    <div className={styles.sectionHeading}><div>
      <h2 id="conversion-heading">Konvertering i testmiljön</h2>
      <p>{report.products[study.product]?.name ?? (study.product === "audhd_test" ? "Svenska AuDHD-testet" : "Norska AuDHD-testet")} · {dates(report.period)} · Jämförelse {dates(report.comparison)}</p>
    </div></div>
    {versions.length > 1 && <>
      <p className={styles.note}>Pris- och betalväggsversion i vald period</p>
      <div className={`${styles.segments} ${styles.priceFilters}`} role="group" aria-label="Version i vald period">
        {versions.map(row => <button key={keyOf(row)} type="button" aria-pressed={variant === row}
          onClick={() => setSelected(keyOf(row))}>{row.offer} · {row.paywall}</button>)}
      </div>
      <p className={styles.note}>Pris- och betalväggsversion i jämförelsen</p>
      <div className={`${styles.segments} ${styles.priceFilters}`} role="group" aria-label="Version i jämförelsen">
        <button type="button" aria-pressed={!priorVariant} onClick={() => setSelectedPrior("")}>Samma version</button>
        {versions.map(row => <button key={keyOf(row)} type="button" aria-pressed={priorVariant === row}
          onClick={() => setSelectedPrior(keyOf(row))}>{row.offer} · {row.paywall}</button>)}
      </div>
    </>}
    {variant && <p className={styles.note}>Prisversion {offer} · Betalväggsversion {paywall}</p>}
    <p className={styles.note}>Redovisade startveckor {coverage(current.weeks)}. I jämförelsen {coverage(prior.weeks)}.</p>
    <div className={styles.scrollTable}><table><thead><tr><th scope="col">Nyckeltal</th><th scope="col">Vald period</th><th scope="col">Jämförelse</th></tr></thead>
      <tbody>{metrics.map(({ label, render }) => <tr key={label}><th scope="row">{label}</th><td>{render(current)}</td><td>{render(prior)}</td></tr>)}</tbody>
    </table></div>
    {selectedSources.length > 0 && <div className={styles.scrollTable}><table><thead><tr><th scope="col">Trafikkälla</th><th scope="col">Konvertering</th><th scope="col">Jämförelse</th><th scope="col">Redovisade veckor</th><th scope="col">Veckor i jämförelsen</th></tr></thead>
      <tbody>{selectedSources.map(source => {
        const { current, prior } = compare(source);
        return <tr key={source}><th scope="row">{channelNames[source]}</th><td>{formatRate(current, "visitorConversion")}</td><td>{formatRate(prior, "visitorConversion")}</td><td>{current.weeks.length}</td><td>{prior.weeks.length}</td></tr>;
      })}</tbody>
    </table></div>}
    <p className={styles.note}>En besöksperiod börjar med ett frivilligt samtycke för en webbläsarkod och följs i sju dagar. En webbläsare kan räknas igen med en ny kod. Andelarna gäller enbart samma frivilligt uppmätta resor i varje kolumn. Små grupper och ofullständiga veckor döljs. Debiterade testbelopp i {currency} visas före återbetalningar.</p>
  </section>;
}

const testSalesColumns = [
  ["current", "orders", "Verifierade köp"],
  ["prior", "orders", "Köp i jämförelsen"],
  ["current", "gross", "Debiterat"],
  ["prior", "gross", "Debiterat i jämförelsen"],
] as const;

function TestSales({ report, currency }: { report: Report; currency: string }) {
  const [sort, setSort] = useState({ index: 0, descending: true });
  const [version, setVersion] = useState<"all" | TestPriceVersion>("all");
  const hasVersions = currency === "SEK" && Boolean(report.testPriceSales);
  const activeVersion = hasVersions ? version : "all";
  const [period, metric] = testSalesColumns[sort.index];
  const rows = testSalesComparison(report, currency, activeVersion).sort((left, right) => {
    const a = left[period]?.[metric];
    const b = right[period]?.[metric];
    if (a === undefined || b === undefined || a === b) {
      return Number(a === undefined) - Number(b === undefined) || left.name.localeCompare(right.name, "sv");
    }
    return sort.descending ? b - a : a - b;
  });
  return <section className={styles.panel} aria-labelledby="test-sales-heading">
    <div className={styles.sectionHeading}>
      <div><h2 id="test-sales-heading">Verifierade testköp</h2><p>{dates(report.period)} · Jämförelse {dates(report.comparison)} · {currency}</p></div>
      {hasVersions && <div className={`${styles.segments} ${styles.priceFilters}`} role="group" aria-label="Prisversion">
        {([["all", "Alla priser"], ["previous", "Tidigare listpris"], ["current", "Nuvarande listpris"]] as const).map(([id, label]) =>
          <button key={id} type="button" aria-pressed={activeVersion === id} onClick={() => setVersion(id)}>{label}</button>)}
      </div>}
    </div>
    <div className={styles.scrollTable}><table><thead><tr><th scope="col">Test</th>
      {testSalesColumns.map(([interval, field, label], index) => <th key={interval + field} scope="col"
        aria-sort={sort.index === index ? (sort.descending ? "descending" : "ascending") : undefined}>
        <button type="button" className={styles.sortButton} onClick={() => setSort({ index, descending: sort.index !== index || !sort.descending })}>
          {label}{sort.index === index && <span aria-hidden="true"> {sort.descending ? "↓" : "↑"}</span>}
        </button>
      </th>)}</tr></thead><tbody>
      {rows.map(row => <tr key={row.product}><th scope="row">{row.name}</th>
        {testSalesColumns.map(([interval, field]) => {
          const value = row[interval]?.[field];
          return <td key={interval + field}>{value === undefined ? "Saknas" : field === "orders" ? numberFormat.format(value) : money(value, currency)}</td>;
        })}
      </tr>)}
    </tbody></table></div>
    <p className={styles.note}>Prisversionerna bygger på journalens Stripe-pris för ADHD- och autismtestet. Debiterat visar betalt belopp efter rabatter och före återbetalningar.</p>
    <p className={styles.note}>Besökskonvertering, intäkt per besökare, mått per teststeg och konvertering per trafikkälla, pris- eller betalväggsversion kräver ett gemensamt mätunderlag. De visas när det finns verifierad täckning.</p>
  </section>;
}

function NorwayCampaign({ report }: { report: Report }) {
  const ads = report.norwayAds;
  const datesCovered = new Set(ads?.map(row => row.day));
  const marketSales = report.sales.filter(row => datesCovered.has(row.day) && norwayProducts.has(row.product));
  const marketAdjustments = report.adjustments.filter(row => datesCovered.has(row.day) && norwayProducts.has(row.product));
  const currencies = Array.from(new Set(["NOK", ...marketSales.map(row => row.currency), ...marketAdjustments.map(row => row.currency)])).sort();
  const latestImport = ads?.map(row => row.importedAt).sort().at(-1);
  return <section className={styles.panel} aria-labelledby="norway-ads-heading">
    <div className={styles.sectionHeading}><div><h2 id="norway-ads-heading">Norgekampanjen</h2><p>Google Ads-kostnader och verifierad försäljning för samma dagar</p></div></div>
    {ads?.length ? <>
      {latestImport && <p className={styles.note}>Senaste kostnadsimport {dateFormat.format(new Date(latestImport))}.</p>}
      <div className={styles.scrollTable}><table><thead><tr><th>Dag</th><th>Exponeringar</th><th>Klick</th><th>Annonskostnad</th><th>Rapportstatus</th></tr></thead>
      <tbody>{ads.map(row => <tr key={row.day}><th scope="row">{row.day}</th><td>{numberFormat.format(row.impressions)}</td>
        <td>{numberFormat.format(row.clicks)}</td><td>{money(row.spend, row.currency)}</td><td>{row.partial ? "Pågående vid import" : "Avslutad vid import"}</td></tr>)}</tbody></table></div>
      <p className={styles.note}>Verifierad försäljning efter återbetalningar för de norska produkterna, alla trafikkällor</p>
      <div className={styles.subtotals}>{currencies.map(code => {
        const total = totals(marketSales, marketAdjustments, report.period, code);
        return <span key={code}><strong>{money(total.gross - total.refunds, code)}</strong> · {numberFormat.format(total.orders)} betalda order</span>;
      })}</div>
    </> : <p className={styles.empty}>{ads === null ? "Kostnadsunderlaget är tillfälligt otillgängligt." : "Inga verifierade annonskostnader har importerats för perioden."}</p>}
    <p className={styles.note}>Tillskrivna köp, CPA och ROAS har status Okänd. De kräver verifierad attribuering för samma kampanj, period och valuta.</p>
  </section>;
}

export function ReportView({ report }: { report: Report }) {
  const currencies = Array.from(new Set([...report.sales, ...report.adjustments].map(row => row.currency))).sort();
  const [selectedCurrency, setCurrency] = useState("SEK");
  const [group, setGroup] = useState<"all" | "test" | "book">("all");
  const currency = currencies.includes(selectedCurrency) ? selectedCurrency : currencies[0] ?? "SEK";
  const current = totals(report.sales, report.adjustments, report.period, currency);
  const before = totals(report.sales, report.adjustments, report.comparison, currency);
  const comparable = Boolean(report.firstDay && report.comparison.from >= report.firstDay);
  const productKeys = new Set([...report.sales, ...report.adjustments]
    .filter(row => row.currency === currency && inPeriod(row.day, report.period)).map(row => row.product));
  const revenue = Array.from(productKeys).filter(key => group === "all" || report.products[key]?.type === group)
    .map(key => ({ key, ...totals(report.sales.filter(row => row.product === key), report.adjustments.filter(row => row.product === key), report.period, currency) }))
    .sort((left, right) => right.gross - left.gross || left.key.localeCompare(right.key));
  const cards = [
    { label: "Debiterat", value: money(current.gross, currency), numeric: current.gross, prior: before.gross },
    { label: "Betalda order", value: numberFormat.format(current.orders), numeric: current.orders, prior: before.orders },
    { label: "Genomsnittligt ordervärde", value: money(current.average, currency), numeric: current.average, prior: before.average },
    { label: "Återbetalat", value: money(current.refunds, currency), numeric: current.refunds, prior: before.refunds },
  ];

  return <>
    {report.siteStatistics !== undefined && <AggregateTraffic report={report} />}
    <div className={styles.reportHeading}>
      <div><h2>Försäljningsöversikt</h2><p>{dates(report.period)} · Jämförelse {dates(report.comparison)}</p></div>
      {currencies.length > 0 && <div className={styles.segments} role="group" aria-label="Valuta">{currencies.map(code => <button key={code} type="button" aria-pressed={currency === code} onClick={() => setCurrency(code)}>{code}</button>)}</div>}
    </div>
    {report.period.to === report.today && <p className={styles.note}>Idag pågår. Beloppen visar det som har hunnit verifieras i journalen.</p>}
    {report.firstDay && report.period.from < report.firstDay && <p className={styles.note}>Journalens första betalningsdag är {report.firstDay}. Tidigare dagar saknar verifierad täckning.</p>}
    {!comparable && <p className={styles.note}>Jämförelseperioden ligger helt eller delvis före journalens täckning.</p>}
    {currencies.length === 0 && <p className={styles.note}>Journalen visar inga verifierade köp eller justeringar i de valda intervallen.</p>}
    <section className={styles.kpis} aria-label="Nyckeltal">{cards.map(card => <article key={card.label} className={styles.kpi}><h3>{card.label}</h3><strong>{card.value}</strong><span>{comparable ? changeText(card.numeric, card.prior) : "Jämförelse saknas"}</span></article>)}</section>
    <div className={styles.subtotals}><span>Efter återbetalningar <strong>{money(current.gross - current.refunds, currency)}</strong></span><span>Genomförda återbetalningar <strong>{current.refundCount}</strong></span><span>Tvister <strong>{current.disputes}</strong></span><span>Historisk trafikkälla <strong>Okänd</strong></span></div>
    <SalesChart report={report} currency={currency} />
    <section className={styles.panel} aria-labelledby="products-heading">
      <div className={styles.sectionHeading}><div><h2 id="products-heading">Försäljning per produkt</h2><p>Självtest och böcker i betalningsjournalen</p></div><div className={styles.segments} role="group" aria-label="Produktgrupp">{([["all", "Alla"], ["test", "Självtest"], ["book", "Böcker"]] as const).map(([key, label]) => <button type="button" key={key} aria-pressed={group === key} onClick={() => setGroup(key)}>{label}</button>)}</div></div>
      <div className={styles.scrollTable}><table><thead><tr><th>Produkt</th><th>Order</th><th>Debiterat</th><th>Återbetalat</th><th>Ordervärde</th></tr></thead><tbody>
        {revenue.map(row => <tr key={row.key}><th scope="row">{report.products[row.key]?.name ?? "Okänd produkt"}</th><td>{row.orders}</td><td>{money(row.gross, currency)}</td><td>{money(row.refunds, currency)}</td><td>{money(row.average, currency)}</td></tr>)}
        {!revenue.length && <tr><td colSpan={5} className={styles.empty}>Inga verifierade produktrader i urvalet.</td></tr>}
      </tbody></table></div>
    </section>
    {report.productStatistics !== undefined && <AggregateTests report={report} />}
    <Iq2VersionStatistics report={report}/>
    {report.iq2VersionSales!==undefined&&<IqCalibration/>}
    <TestSales report={report} currency={currency} />
    <section className={styles.panel} aria-labelledby="price-heading">
      <div className={styles.sectionHeading}><div><h2 id="price-heading">Verifierade prisversioner</h2><p>Listpriser med minst ett verifierat köp på vardera prisversionen</p></div></div>
      {report.prices.some(item => item.currency === currency) ? <div className={styles.scrollTable}><table><thead><tr><th>Produkt</th><th>Tidigare</th><th>Nytt pris</th><th>Första verifierade köp med nytt pris</th></tr></thead><tbody>
        {report.prices.filter(item => item.currency === currency).map(item => <tr key={item.product}><th scope="row">{report.products[item.product]?.name ?? "Okänd produkt"}</th><td>{money(item.previous, currency)}</td><td>{money(item.current, currency)}</td><td>{item.firstObserved}</td></tr>)}
      </tbody></table></div> : <p className={styles.empty}>Verifierade prisversioner saknas för den valda valutan och perioden.</p>}
    </section>
    {report.engagement !== undefined && <section className={styles.panel} aria-labelledby="engagement-heading">
      <div className={styles.sectionHeading}><div><h2 id="engagement-heading">Bokaktivitet och äldre sidvisningar</h2><p>Samtyckesbaserade händelser per avslutad kalendervecka</p></div></div>
      {report.engagement?.length ? <div className={styles.scrollTable}><table>
        <thead><tr><th>Veckan börjar</th><th>Marknad</th><th>Händelse</th><th>Antal</th></tr></thead>
        <tbody>{report.engagement.map(row => <tr key={`${row.week}-${row.market}-${row.event}`}>
          <th scope="row">{row.week}</th><td>{row.market === "no" ? "Norge" : "Sverige"}</td>
          <td>{stepNames[row.event] ?? row.event}</td><td>{numberFormat.format(row.count)}</td>
        </tr>)}</tbody></table></div>
        : <p className={styles.empty}>{report.engagement === null ? "Statistiken är tillfälligt otillgänglig." : "Det finns inga redovisningsbara värden i de avslutade veckor som ryms i perioden."}</p>}
      <p className={styles.note}>Grupper med färre än tio händelser visas som saknade. Varje händelse räknas separat från den verifierade försäljningen.</p>
    </section>}
    {!!report.traffic?.length && <section className={styles.panel} aria-labelledby="traffic-heading">
      <div className={styles.sectionHeading}><div><h2 id="traffic-heading">Tidigare trafikmätning</h2><p>Begränsad mätning av landningssidor och trafikkällor före den nya statistiken</p></div></div>
      {report.traffic?.length ? <div className={styles.scrollTable}><table><thead>
        <tr><th>Veckan börjar</th><th>Landningsgrupp</th><th>Källa</th><th>Flikbesök</th></tr>
      </thead><tbody>{report.traffic.map(row => <tr key={`${row.week}-${row.landing}-${row.channel}`}>
        <th scope="row">{row.week}</th><td>{landingNames[row.landing]}</td><td>{channelNames[row.channel]}</td><td>{numberFormat.format(row.visits)}</td>
      </tr>)}</tbody></table></div> : <p className={styles.empty}>{report.traffic === null ? "Trafikunderlaget är tillfälligt otillgängligt." : "Inga grupper kan visas för hela avslutade veckor i perioden."}</p>}
      <p className={styles.note}>Ett flikbesök kan börja på nytt efter 30 minuters mätinaktivitet. Källa bygger på tillgängliga kanalmarkörer. Grupper med färre än tio flikbesök visas inte.</p>
    </section>}
    {!!report.funnel?.length && <section className={styles.panel} aria-labelledby="funnel-heading">
      <div className={styles.sectionHeading}><div><h2 id="funnel-heading">Tidigare teststatistik</h2><p>Observerade steg inom samma grupp av teststarter</p></div></div>
      {report.funnel?.length ? <div className={styles.scrollTable}><table><thead>
        <tr><th>Veckan börjar</th><th>Marknad</th><th>Teststarter</th><th>Slutförda</th><th>Checkout</th><th>Ingen uppmätt slutföring</th></tr>
      </thead><tbody>{report.funnel.map(row => <tr key={`${row.week}-${row.market}`}>
        <th scope="row">{row.week}</th><td>{row.market === "no" ? "Norge" : "Sverige"}</td><td>{numberFormat.format(row.started)}</td>
        <td>{row.completed === null ? "–" : `${numberFormat.format(row.completed)} · ${rateFormat.format(row.completed / row.started)}`}</td>
        <td>{row.checkout === null ? "–" : `${numberFormat.format(row.checkout)} · ${rateFormat.format(row.checkout / row.started)}`}</td>
        <td>{row.completed === null ? "–" : numberFormat.format(row.started - row.completed)}</td>
      </tr>)}</tbody></table></div> : <p className={styles.empty}>{report.funnel === null ? "Testtratten är tillfälligt otillgänglig." : "Testtratten behöver fler starter under hela avslutade veckor i perioden."}</p>}
      <p className={styles.note}>Andelarna gäller slutförande och checkout inom två timmar från en uppmätt teststart. Uteblivna steg kan bero på avhopp, omladdning, återkallat samtycke eller blockerad mätning. Små grupper döljs. Verifierade köp visas i försäljningsöversikten.</p>
    </section>}
    {report.norwayAds !== undefined && <NorwayCampaign report={report} />}
    {report.conversion && <ConversionPanel rows={report.conversion} report={report} />}
    <details className={styles.definitions}><summary>Mätdefinitioner och täckning</summary><ul>
      <li>Datumen gäller svensk tid. Samtliga belopp visas i debiteringens valuta.</li>
      <li>Order motsvarar en Stripe-verifierad betalning. Debiterat är faktiskt belopp efter rabatt. Genomsnittligt ordervärde är debiterat delat med antalet order.</li>
      <li>Återbetalningar räknas på justeringsdagen och kan avse tidigare order. Efter återbetalningar exkluderar avgifter och räknar inte av tvister.</li>
      <li>Trafikkälla och konverteringsgrad är okända i den historiska betalningsjournalen.</li>
    </ul></details>
  </>;
}

export default function Controlcenter() {
  const today = stockholmDay();
  const [preset, setPreset] = useState<Preset>("28");
  const [query, setQuery] = useState(() => new URLSearchParams({ period: "28" }));
  const [result, setResult] = useState<Result | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    void requestReport(query, signal).then(async next => {
      if (signal.aborted) return;
      setResult(next);
      if (!next.report) return;
      const params = new URLSearchParams(query);
      params.set("view", "statistics");
      let statistics: ReportStatistics;
      try {
        const reply = await requestControlcenter(params, signal);
        if (!reply.ok) throw new Error("Statistics unavailable");
        statistics = await reply.json() as ReportStatistics;
      } catch {
        statistics = { siteStatistics: null, productStatistics: null };
      }
      if (!signal.aborted) setResult({ report: { ...next.report, ...statistics } });
    }, () => {
      if (!signal.aborted) setResult({ error: "Försäljningsunderlaget kunde inte hämtas." });
    });
    return () => controller.abort();
  }, [query]);

  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const params = new URLSearchParams({ period: preset });
    for (const key of ["from", "to", "compareFrom", "compareTo"]) {
      const value = form.get(key);
      if (typeof value === "string" && value && (preset === "custom" || key.startsWith("compare"))) params.set(key, value);
    }
    setResult(null);
    setQuery(params);
  }

  return <main className={styles.shell}>
    <header className={styles.masthead}><div><p>Relationsvarning</p><h1>Kontrollcenter</h1></div><Link href="/">Till webbplatsen</Link></header>
    <div className={styles.content}>
      <section className={styles.filters} aria-label="Rapportperiod">
        <form onSubmit={apply}>
          <div className={styles.periodRow}><label>Rapportperiod<select value={preset} onChange={event => setPreset(event.target.value as Preset)}>{presets.map(([id, label]) => <option value={id} key={id}>{label}</option>)}</select></label><button type="submit" className={styles.apply}>Visa period</button></div>
          {preset === "custom" && <div className={styles.dateFields}><label>Från och med<input required name="from" type="date" max={today} defaultValue={dateShift(today, -27)} /></label><label>Till och med<input required name="to" type="date" max={today} defaultValue={today} /></label></div>}
          <details className={styles.compare}><summary>Egen jämförelseperiod</summary><div className={styles.dateFields}><label>Jämför från<input name="compareFrom" type="date" max={today} /></label><label>Jämför till<input name="compareTo" type="date" max={today} /></label></div></details>
        </form>
        <p className={styles.freshness}><strong>Stripe-verifierad journal</strong><span>{result?.report?.observedAt ? "Senaste journalobservation " + dateFormat.format(new Date(result.report.observedAt)) : "Europe/Stockholm"}</span></p>
      </section>
      {result?.report ? <><RealtimePanel /><ReportView report={result.report} /></> : <section className={styles.panel} aria-live="polite">
        <h2>{result ? result.error : "Hämtar verifierad försäljning…"}</h2>
        {result?.status === 401 && <p><Link href="/mina-sidor">Logga in på Mina sidor</Link> och välj Öppna Kontrollcentret.</p>}
      </section>}
    </div>
  </main>;
}
