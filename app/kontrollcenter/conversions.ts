import { dateShift, inPeriod, type Period } from "./report";
import type { TrafficChannel } from "../_analytics/firstParty";

export type ConversionWeek = {
  week: string;
  channel: "all" | TrafficChannel;
  offer: string;
  paywall: string;
  visits: number;
  landings: number | null;
  starts: number | null;
  completions: number | null;
  paywalls: number | null;
  checkouts: number | null;
  buyers: number | null;
  orders: number | null;
  gross: number | null;
};

const measures = ["visits", "landings", "starts", "completions", "paywalls", "checkouts", "buyers", "orders", "gross"] as const;
type Measure = typeof measures[number];

export const conversionRateMeasures = {
  visitorConversion: ["buyers", "visits"],
  landingConversion: ["buyers", "landings"],
  completionRate: ["completions", "starts"],
  paywallConversion: ["buyers", "paywalls"],
  checkoutConversion: ["buyers", "checkouts"],
} as const satisfies Record<string, readonly [Measure, Measure]>;

export type ConversionRate = keyof typeof conversionRateMeasures;

export function conversionPeriod(rows: ConversionWeek[], period: Period, channel: ConversionWeek["channel"], offer: string, paywall: string) {
  const selected = rows.filter(row => row.channel === channel && row.offer === offer && row.paywall === paywall
    && inPeriod(row.week, period) && inPeriod(dateShift(row.week, 6), period));
  const values = Object.fromEntries(measures.map(key => [key, selected.length && selected.every(row => row[key] !== null)
    ? selected.reduce((sum, row) => sum + (row[key] ?? 0), 0) : null])) as Record<Measure, number | null>;
  const ratio = (numerator: Measure, denominator: Measure) => {
    const n = values[numerator], d = values[denominator];
    return n === null || d === null || d === 0 ? null : n / d;
  };
  return {
    ...values, weeks: selected.map(row => row.week).sort(),
    visitorConversion: ratio(...conversionRateMeasures.visitorConversion),
    landingConversion: ratio(...conversionRateMeasures.landingConversion),
    completionRate: ratio(...conversionRateMeasures.completionRate),
    paywallConversion: ratio(...conversionRateMeasures.paywallConversion),
    checkoutConversion: ratio(...conversionRateMeasures.checkoutConversion),
    revenuePerVisitor: ratio("gross", "visits"),
    revenuePerStart: ratio("gross", "starts"),
    revenuePerPaywall: ratio("gross", "paywalls"),
  };
}

export function conversionRateBasis(statistics: ReturnType<typeof conversionPeriod>, key: ConversionRate) {
  const [numeratorKey, denominatorKey] = conversionRateMeasures[key];
  const numerator = statistics[numeratorKey], denominator = statistics[denominatorKey];
  if (statistics[key] === null || numerator === null || denominator === null) return null;
  return { numerator, denominator };
}
