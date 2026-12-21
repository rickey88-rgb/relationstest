import { norwegian } from "../_content/market";

const productionOrigin = "https://www.relationsvarning.se";

export function norwayIndexable() {
  return process.env.NORWAY_INDEXABLE === "true" && process.env.VERCEL_ENV !== "preview";
}

export function norwayStripeEnvironment() {
  const mode = process.env.NORWAY_CHECKOUT_MODE;
  if (mode === "live" && process.env.VERCEL_ENV !== "preview") {
    const key = process.env.STRIPE_SECRET_KEY?.trim() ?? "";
    if (/^(sk|rk)_live_/.test(key)) return { key, live: true, origin: productionOrigin };
  }
  if (mode === "test" && process.env.VERCEL_ENV !== "production") {
    const key = process.env.NORWAY_STRIPE_TEST_KEY?.trim() ?? "";
    const origin = new URL(process.env.NORWAY_TEST_ORIGIN ?? (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000"));
    if (/^(sk|rk)_test_/.test(key) && (origin.hostname === "localhost" || origin.hostname.endsWith(".vercel.app"))) {
      return { key, live: false, origin: origin.origin };
    }
  }
  throw new Error("Norwegian checkout is unavailable");
}


export function norwayCheckoutOrigin() {
  try { return norwayStripeEnvironment().origin; }
  catch { return productionOrigin; }
}

function norwegianReportProductId() {
  const productId = process.env.NORWAY_REPORT_PRODUCT_ID?.trim() ?? "";
  if (!/^prod_[A-Za-z0-9]+$/.test(productId)) throw new Error("Norwegian report product is unavailable");
  return productId;
}

export function norwegianReportStripe() {
  const configured = norwayStripeEnvironment();
  const priceId = process.env.NORWAY_REPORT_PRICE_79_ID?.trim() ?? "";
  const productId = norwegianReportProductId();
  if (!/^price_[A-Za-z0-9]+$/.test(priceId) || priceId === process.env.NORWAY_REPORT_PRICE_ID?.trim()) {
    throw new Error("Norwegian 79 NOK report price is unavailable");
  }
  return { ...configured, productId, priceId, currency: "nok", amount: norwegian.reportPrice * 100 } as const;
}

export function norwegianReportVerification() {
  const prices = new Map<string, number>();
  const legacy = process.env.NORWAY_REPORT_PRICE_ID?.trim() ?? "";
  const current = process.env.NORWAY_REPORT_PRICE_79_ID?.trim() ?? "";
  if (/^price_[A-Za-z0-9]+$/.test(legacy)) prices.set(legacy, 19900);
  if (current !== legacy && /^price_[A-Za-z0-9]+$/.test(current)) prices.set(current, norwegian.reportPrice * 100);
  if (prices.size === 0) throw new Error("Norwegian report prices are unavailable");
  return { ...norwayStripeEnvironment(), productId: norwegianReportProductId(), prices };
}

export function norwegianReportForSale() {
  if (process.env.NORWAY_REPORT_CHECKOUT_ENABLED !== "true") return false;
  try {
    const { live } = norwegianReportStripe();
    const taxMode = process.env.NORWAY_REPORT_TAX_MODE;
    return !live || (taxMode === "below-threshold" || taxMode === "stripe-tax");
  } catch { return false; }
}
