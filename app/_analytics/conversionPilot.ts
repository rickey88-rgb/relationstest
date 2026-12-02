import { trafficChannels, type TrafficChannel } from "./firstParty";

export const conversionPilotEnabled = process.env.NEXT_PUBLIC_RV_CONVERSION_PILOT === "sandbox-v1";
export const conversionConsentVersion = "conversion-sandbox-v1";
export const conversionStudyDays = 7;
export const swedishPilotConsentVersion = "sv-audhd-18-v1";
export const swedishPilotDays = 30;
export const conversionIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[a-f0-9]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
export const conversionProduct = "audhd_test_no";
export const conversionOffer = "no-report-offer-v1";
export const conversionPaywall = "no-report-paywall-v1";
export const conversionStudies = {
  "no-audhd-v1": {
    product: conversionProduct, currency: "nok", publicPath: "/no", landing: "/no/audhd-test",
    questionnaire: "/no/audhd-test/test", offer: conversionOffer, paywall: conversionPaywall,
  },
  "sv-audhd-v1": {
    product: "audhd_test", currency: "sek", publicPath: "/", landing: "/audhd-test",
    questionnaire: "/audhd-test/test", offer: "sv-report-79-v1", paywall: "sv-report-paywall-v1",
  },
} as const;
export type ConversionStudyId = keyof typeof conversionStudies;
export function isConversionStudy(value: unknown): value is ConversionStudyId {
  return typeof value === "string" && Object.hasOwn(conversionStudies, value);
}
const sandboxSources = trafficChannels;

export function isConversionSource(value: unknown): value is TrafficChannel {
  return sandboxSources.some(source => value === source);
}
