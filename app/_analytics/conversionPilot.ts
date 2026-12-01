import { trafficChannels, type TrafficChannel } from "./firstParty";

export const conversionPilotEnabled = process.env.NEXT_PUBLIC_RV_CONVERSION_PILOT === "sandbox-v1";
export const conversionConsentVersion = "conversion-sandbox-v1";
export const conversionStudyDays = 7;
export const conversionIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[a-f0-9]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
export const conversionProduct = "audhd_test_no";
export const conversionOffer = "no-report-offer-v1";
export const conversionPaywall = "no-report-paywall-v1";
const sandboxSources = trafficChannels;

export function isConversionSource(value: unknown): value is TrafficChannel {
  return sandboxSources.some(source => value === source);
}
