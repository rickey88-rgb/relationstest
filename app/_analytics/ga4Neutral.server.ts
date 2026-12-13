import { GA_MEASUREMENT_ID } from "./config";
import type { Ga4NeutralMode } from "./ga4Neutral";

const syntheticStream = "G-EBHPW97SVD";

export function ga4NeutralConfiguration() {
  const target = process.env.RV_GA4_NEUTRAL_MODE;
  const historical = target === "historical";
  const mode: Ga4NeutralMode | undefined = target === "sandbox" && process.env.VERCEL_ENV === "preview" ? "sandbox"
    : (target === "production" || historical) && process.env.VERCEL_ENV === "production"
      && process.env.RV_GA4_NEUTRAL_PRODUCTION_REVIEW === "neutral-v2-approved" ? "production" : undefined;
  if (!mode) return null;
  if (historical) {
    const secret = process.env.GA4_MEASUREMENT_PROTOCOL_API_SECRET?.trim() ?? "";
    if (!/^[A-Za-z0-9_-]{10,100}$/.test(secret)) return null;
    return { mode, measurement: GA_MEASUREMENT_ID, secret, historical };
  }
  const measurement = (mode === "sandbox" ? process.env.RV_GA4_NEUTRAL_TEST_MEASUREMENT_ID : process.env.RV_GA4_NEUTRAL_PRODUCTION_MEASUREMENT_ID)?.trim() ?? "";
  const secret = (mode === "sandbox" ? process.env.RV_GA4_NEUTRAL_TEST_SECRET : process.env.RV_GA4_NEUTRAL_PRODUCTION_SECRET)?.trim() ?? "";
  if (!/^G-[A-Z0-9]{5,20}$/.test(measurement) || measurement === GA_MEASUREMENT_ID
    || (mode === "production" && (measurement === syntheticStream || measurement === process.env.RV_GA4_NEUTRAL_TEST_MEASUREMENT_ID?.trim()))
    || !/^[A-Za-z0-9_-]{10,100}$/.test(secret)) return null;
  return { mode, measurement, secret, historical };
}
