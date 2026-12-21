import type { LandingGroup, TrafficChannel } from "../_analytics/firstParty";
import type { ConversionWeek } from "./conversions";
import type { ProductMetric } from "../_analytics/firstParty";

export const presets = [
  ["today", "Idag"], ["yesterday", "Igår"], ["7", "Senaste 7 dagarna"], ["28", "Senaste 28 dagarna"],
  ["month", "Innevarande månad"], ["all", "Hela perioden"], ["custom", "Eget intervall"],
] as const;
export type Preset = typeof presets[number][0];
export type Period = { from: string; to: string };
export type SalesDay = { day: string; product: string; currency: string; orders: number; gross: number };
export type AdjustmentDay = { day: string; product: string; currency: string; kind: "refund" | "dispute"; status: string; count: number; amount: number };
export type Product = { name: string; type: "test" | "book" | "unknown" };
export type PriceChange = { product: string; currency: string; previous: number; current: number; firstObserved: string };
export type TestPriceVersion = "previous" | "current";
export type TestPriceSales = { rows: (SalesDay & { version: TestPriceVersion })[]; products: string[] };
export type EngagementWeek = { week: string; market: "sv" | "no"; event: string; count: number };
export type TrafficWeek = { week: string; landing: LandingGroup; channel: TrafficChannel; visits: number };
export type FunnelWeek = { week: string; market: "sv" | "no"; started: number; completed: number | null; checkout: number | null };
export type RealtimeVisits = { windows: { minutes: number; minimumViews: number; minimumVisits: number }[]; checkedAt: string };
export type SiteDay = { day: string; views: number; visits: number };
export type SiteTrafficDay = { day: string; dimension: "landing" | "channel" | "campaign"; category: string; visits: number };
export type ProductWeek = { week: string; product: string; metric: ProductMetric; total: number };
export type AdsDay = { day: string; currency: string; spend: number; impressions: number; clicks: number; importedAt: string; partial: boolean };
export type Report = {
  period: Period; comparison: Period; firstDay: string | null; today: string; observedAt: string | null;
  sales: SalesDay[]; adjustments: AdjustmentDay[]; products: Record<string, Product>; prices: PriceChange[];
  testPriceSales?: TestPriceSales | null;
  conversion?: ConversionWeek[] | null;
  conversionStudy?: import("../_analytics/conversionPilot").ConversionStudyId;
  engagement?: EngagementWeek[] | null;
  traffic?: TrafficWeek[] | null;
  funnel?: FunnelWeek[] | null;
  norwayAds?: AdsDay[] | null;
  siteStatistics?: { firstDay: string | null; days: SiteDay[]; traffic: SiteTrafficDay[] } | null;
  productStatistics?: ProductWeek[] | null;
  iq2VersionSales?: {day:string;presentation_version:string;orders:number;gross:number}[] | null;
};
export type ReportStatistics = Pick<Report, "engagement" | "traffic" | "funnel" | "norwayAds"
  | "conversion" | "conversionStudy" | "siteStatistics" | "productStatistics">;

const dayMs = 86_400_000;
const calendar = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Stockholm", year: "numeric", month: "2-digit", day: "2-digit" });

export function stockholmDay(now = new Date()) {
  return calendar.format(now);
}

export function dateShift(day: string, offset: number) {
  return new Date(Date.parse(day + "T00:00:00Z") + offset * dayMs).toISOString().slice(0, 10);
}

export function periodLength(period: Period) {
  return (Date.parse(period.to) - Date.parse(period.from)) / dayMs + 1;
}

function validDate(value: string | null): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value < "2000-01-01") return false;
  const parsed = Date.parse(value + "T00:00:00Z");
  return Number.isFinite(parsed) && new Date(parsed).toISOString().slice(0, 10) === value;
}

function customPeriod(from: string | null, to: string | null, today: string) {
  if (!validDate(from) || !validDate(to) || from > to || to > today || periodLength({ from, to }) > 3660) {
    throw new RangeError("Välj giltiga datum inom ett intervall på högst tio år.");
  }
  return { from, to };
}

export function selectPeriods(params: URLSearchParams, today: string, firstDay: string | null) {
  const mode = params.get("period") ?? "28";
  let period: Period;
  switch (mode) {
    case "today": period = { from: today, to: today }; break;
    case "yesterday": { const day = dateShift(today, -1); period = { from: day, to: day }; break; }
    case "7": period = { from: dateShift(today, -6), to: today }; break;
    case "28": period = { from: dateShift(today, -27), to: today }; break;
    case "month": period = { from: today.slice(0, 7) + "-01", to: today }; break;
    case "all": period = { from: firstDay ?? today, to: today }; break;
    case "custom": period = customPeriod(params.get("from"), params.get("to"), today); break;
    default: throw new RangeError("Okänt datumintervall.");
  }
  const comparison = params.has("compareFrom") || params.has("compareTo")
    ? customPeriod(params.get("compareFrom"), params.get("compareTo"), today)
    : { from: dateShift(period.from, -periodLength(period)), to: dateShift(period.from, -1) };
  return { period, comparison };
}

export function inPeriod(day: string, period: Period) {
  return day >= period.from && day <= period.to;
}

export function testSalesComparison(report: Report, currency: string, version: "all" | TestPriceVersion) {
  const priceSales = report.testPriceSales;
  const rows = version === "all" ? report.sales : priceSales?.rows.filter(row => row.version === version) ?? [];
  const sales = rows.filter(row => row.currency === currency);
  const summarize = (productSales: SalesDay[], period: Period) => {
    if (!report.firstDay || period.from < report.firstDay) return null;
    return productSales.reduce((sum, row) => inPeriod(row.day, period)
      ? { orders: sum.orders + row.orders, gross: sum.gross + row.gross } : sum, { orders: 0, gross: 0 });
  };
  return Object.entries(report.products).filter(([product, details]) => details.type === "test"
    && (version === "all" || (currency === "SEK" && priceSales?.products.includes(product))))
    .map(([product, details]) => {
      const productSales = sales.filter(row => row.product === product);
      return { product, name: details.name, current: summarize(productSales, report.period), prior: summarize(productSales, report.comparison) };
    });
}

export function totals(sales: SalesDay[], adjustments: AdjustmentDay[], period: Period, currency: string) {
  let orders = 0, gross = 0, refunds = 0, refundCount = 0, disputes = 0;
  for (const row of sales) if (row.currency === currency && inPeriod(row.day, period)) { orders += row.orders; gross += row.gross; }
  for (const row of adjustments) {
    if (row.currency !== currency || !inPeriod(row.day, period)) continue;
    if (row.kind === "refund" && row.status === "succeeded") { refunds += row.amount; refundCount += row.count; }
    if (row.kind === "dispute") disputes += row.count;
  }
  return { orders, gross, refunds, refundCount, disputes, average: orders ? gross / orders : null };
}
