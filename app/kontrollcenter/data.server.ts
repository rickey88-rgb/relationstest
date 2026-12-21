import postgres from "postgres";
import { testConfig } from "../_analytics/config";
import { npfPrices } from "../_content/npfPricing";
import { BOOK_CATALOG } from "../_lib/bookCatalog";
import { NORWEGIAN_BOOK } from "../_lib/norwegianBook";
import { firstPartyEnabled, freeTestProducts } from "../_analytics/firstParty";
import { conversionSandboxStudy } from "../_analytics/conversionPilot.server";
import type { ConversionWeek } from "./conversions";
import { selectPeriods, stockholmDay, type AdjustmentDay, type AdsDay, type EngagementWeek, type FunnelWeek, type Product, type ProductWeek, type RealtimeVisits, type Report, type ReportStatistics, type SalesDay, type SiteDay, type SiteTrafficDay, type TestPriceVersion, type TrafficWeek } from "./report";

let sql: ReturnType<typeof postgres> | undefined;
let statisticsSql: ReturnType<typeof postgres> | undefined;
const productNames: Record<string, Product> = {
  ...Object.fromEntries(Object.entries(testConfig).map(([key, value]) => [key, { name: value.name, type: "test" }])),
  ...Object.fromEntries(Object.entries(freeTestProducts).map(([key, name]) => [key, { name, type: "test" }])),
  ...Object.fromEntries(BOOK_CATALOG.map(book => ["product" in book ? book.product : book.id.replaceAll("-", "_"), { name: book.title, type: "book" }])),
  [NORWEGIAN_BOOK.product]: { name: NORWEGIAN_BOOK.title, type: "book" },
  persona_test: { name: "PERSONA", type: "test" },
  unmapped: { name: "Okänd produkt", type: "unknown" },
};
const testPriceVersions = new Map<string, { product: string; version: TestPriceVersion }>(Object.entries(npfPrices).flatMap(([product, prices]) =>
  (["previous", "current"] as const).map(version => [prices[version].priceId, { product, version }] as const)));

function database() {
  const url = process.env.RV_CONTROLCENTER_DATABASE_URL?.trim();
  if (!url) throw new Error("Controlcenter database unavailable");
  const ca = process.env.RV_CONTROLCENTER_DATABASE_CA?.trim().replace(/\\n/g, "\n");
  const connectionUrl = new URL(url);
  const username = decodeURIComponent(connectionUrl.username).split(".")[0];
  if (username !== "rv_controlcenter_reader") throw new Error("Controlcenter requires its reporting role");
  // Supavisor transaction pooling can stall when multiple queries are in flight
  // on one connection. In postgres.js a limit of 1 still allows one queued query.
  connectionUrl.searchParams.set("max_pipeline", "0");
  return postgres(connectionUrl.toString(), { max: 1, prepare: false, idle_timeout: 20, connect_timeout: 6,
    ssl: { rejectUnauthorized: true, ...(ca ? { ca } : {}) } });
}

export async function readRealtimeVisits(): Promise<RealtimeVisits | null> {
  if (!firstPartyEnabled) return null;
  const db = (statisticsSql ??= database());
  const windows = await db<RealtimeVisits["windows"]>`
    select window_minutes as minutes, minimum_views::float8 as "minimumViews",
           minimum_visits::float8 as "minimumVisits"
    from rv_first_party.site_live order by window_minutes
  `;
  return { windows, checkedAt: new Date().toISOString() };
}

async function reportPeriods(db: ReturnType<typeof postgres>, params: URLSearchParams) {
  const today = stockholmDay();
  const [bounds] = await db<{ first_day: string | null; observed_at: Date | null }[]>`
    select min(day)::text as first_day, max(observed_at) as observed_at from rv_controlcenter.sales_daily
  `;
  const { period, comparison } = selectPeriods(params, today, bounds.first_day);
  return { today, period, comparison, firstDay: bounds.first_day, observedAt: bounds.observed_at?.toISOString() ?? null };
}

export async function readReport(params: URLSearchParams): Promise<Report> {
  const db = (sql ??= database());
  const dates = await reportPeriods(db, params);
  const { period, comparison } = dates;
  const verifiedPrices = Array.from(testPriceVersions.keys());
  const [sales, adjustments, evidence, priceSales] = await Promise.all([
    db<SalesDay[]>`
      select day::text, product_key as product, upper(currency) as currency,
             orders::float8 as orders, gross_minor::float8 as gross
      from rv_controlcenter.sales_daily
      where day between ${period.from}::date and ${period.to}::date
         or day between ${comparison.from}::date and ${comparison.to}::date
      order by day
    `,
    db<AdjustmentDay[]>`
      select day::text, product_key as product, upper(currency) as currency, kind, status,
             quantity::float8 as count, amount_minor::float8 as amount
      from rv_controlcenter.adjustments_daily
      where day between ${period.from}::date and ${period.to}::date
         or day between ${comparison.from}::date and ${comparison.to}::date
      order by day
    `,
    db<{ price_id: string; first_day: string }[]>`
      select price_id, first_day::text from rv_controlcenter.price_evidence
      where currency = 'sek' and price_id = any(${db.array(verifiedPrices)}::text[])
    `,
    db<(SalesDay & { price_id: string })[]>`
      select day::text, product_key as product, upper(currency) as currency, price_id,
             orders::float8 as orders, gross_minor::float8 as gross
      from rv_controlcenter.price_sales_daily
      where currency = 'sek' and price_id = any(${db.array(verifiedPrices)}::text[])
        and (day between ${period.from}::date and ${period.to}::date
          or day between ${comparison.from}::date and ${comparison.to}::date)
      order by day
    `.catch(() => null),
  ]);
  const observedPrices = new Map(evidence.map(row => [row.price_id, row.first_day]));
  const prices = Object.entries(npfPrices).flatMap(([key, data]) => {
    const firstObserved = observedPrices.get(data.current.priceId);
    return firstObserved && observedPrices.has(data.previous.priceId) && firstObserved >= period.from && firstObserved <= period.to
      ? [{ product: key, currency: "SEK", previous: data.previous.amount, current: data.current.amount, firstObserved }]
      : [];
  });
  const testPriceSales = priceSales === null ? null : {
    rows: priceSales.flatMap(({ price_id, ...row }) => {
      const known = testPriceVersions.get(price_id);
      return known?.product === row.product ? [{ ...row, version: known.version }] : [];
    }),
    products: Object.keys(npfPrices),
  };
  const iq2VersionSales=process.env.IQ2_LAUNCH_APPROVED==="true"?await db<NonNullable<Report["iq2VersionSales"]>>`
    select day::text,presentation_version,orders::float8 as orders,gross_minor::float8 as gross
    from rv_controlcenter.iq2_version_sales_daily where (day between ${period.from}::date and ${period.to}::date or day between ${comparison.from}::date and ${comparison.to}::date)
    order by day`.catch(()=>null):undefined;
  return { ...dates, products: productNames, sales, adjustments, prices, testPriceSales,iq2VersionSales };
}

export async function readStatistics(params: URLSearchParams): Promise<ReportStatistics> {
  const db = (statisticsSql ??= database());
  const { period, comparison } = await reportPeriods(db, params);
  const study = conversionSandboxStudy();
  const [engagement, traffic, funnel, norwayAds, conversion, siteStatistics, productStatistics] = await Promise.all([
    firstPartyEnabled ? db<EngagementWeek[]>`
      select week_start::text as week, market, event, count::float8 as count
      from rv_first_party.closed_week_counts
      where week_start >= ${period.from}::date and week_start + 6 <= ${period.to}::date
        and event in ('public_view', 'book_view', 'book_checkout')
      order by week_start, market, event
    `.catch(() => null) : undefined,
    firstPartyEnabled ? db<TrafficWeek[]>`
      select week_start::text as week, landing, channel, visits::float8 as visits
      from rv_first_party.closed_week_visits
      where week_start >= ${period.from}::date and week_start + 6 <= ${period.to}::date
      order by week_start desc, visits desc, landing, channel
    `.catch(() => null) : undefined,
    firstPartyEnabled ? db<FunnelWeek[]>`
      select week_start::text as week, market, started::float8 as started,
             completed::float8 as completed, checkout::float8 as checkout
      from rv_first_party.closed_week_test_funnel
      where week_start >= ${period.from}::date and week_start + 6 <= ${period.to}::date
      order by week_start desc, market
    `.catch(() => null) : undefined,
    firstPartyEnabled ? db<AdsDay[]>`
      select day::text, currency, spend_minor::float8 as spend, impressions::float8 as impressions,
             clicks::float8 as clicks, to_char(imported_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') as "importedAt", partial
      from rv_first_party.norway_ads_report
      where day between ${period.from}::date and ${period.to}::date
      order by day desc
    `.catch(() => null) : undefined,
    study ? db<ConversionWeek[]>`
      select week::text, channel, offer, paywall, visits::float8, landings::float8, starts::float8,
             completions::float8, paywalls::float8, checkouts::float8, buyers::float8, orders::float8, gross_minor::float8 as gross
      from rv_conversion.report
      where product = ${study.product} and currency = ${study.currency}
        and ((week >= ${period.from}::date and week + 6 <= ${period.to}::date)
          or (week >= ${comparison.from}::date and week + 6 <= ${comparison.to}::date))
      order by week, offer, paywall, channel
    `.catch(() => null) : undefined,
    firstPartyEnabled ? Promise.all([
      db<{ first_day: string | null }[]>`select min(day)::text as first_day from rv_first_party.site_days`,
      db<SiteDay[]>`
        select day::text, views::float8, visits::float8 from rv_first_party.site_days
        where day between ${period.from}::date and ${period.to}::date
           or day between ${comparison.from}::date and ${comparison.to}::date
      `,
      db<SiteTrafficDay[]>`
        select day::text, dimension, category, visits::float8 from rv_first_party.site_traffic
        where day between ${period.from}::date and ${period.to}::date
           or day between ${comparison.from}::date and ${comparison.to}::date
      `,
    ]).then(([coverage, days, traffic]) => ({ firstDay: coverage[0].first_day, days, traffic })).catch(() => null) : undefined,
    firstPartyEnabled ? db<ProductWeek[]>`
      select week_start::text as week, product, metric, total::float8
      from rv_first_party.product_weeks
      where (week_start >= ${period.from}::date and week_start + 6 <= ${period.to}::date)
         or (week_start >= ${comparison.from}::date and week_start + 6 <= ${comparison.to}::date)
    `.catch(() => null) : undefined,
  ]);
  return { engagement, traffic, funnel, norwayAds, conversion,
    conversionStudy: study?.id, siteStatistics, productStatistics };
}
