import { GA_MEASUREMENT_ID } from "./config";

export function ga4NeutralConfiguration() {
  const measurement = process.env.RV_GA4_NEUTRAL_TEST_MEASUREMENT_ID?.trim() ?? "";
  const secret = process.env.RV_GA4_NEUTRAL_TEST_SECRET?.trim() ?? "";
  if (process.env.VERCEL_ENV === "production" || process.env.RV_GA4_NEUTRAL_MODE !== "sandbox"
    || !/^G-[A-Z0-9]{5,20}$/.test(measurement) || measurement === GA_MEASUREMENT_ID
    || !/^[A-Za-z0-9_-]{10,100}$/.test(secret)) return null;
  return { measurement, secret };
}
