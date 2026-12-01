import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { conversionIdPattern, conversionOffer, conversionPaywall, conversionPilotEnabled } from "./conversionPilot";

const digestPattern = /^[a-f0-9]{64}$/;

export function conversionSandboxActive() {
  return conversionPilotEnabled && process.env.VERCEL_ENV !== "production"
    && process.env.RV_CONVERSION_MODE === "sandbox" && process.env.NORWAY_CHECKOUT_MODE === "test";
}

export function conversionDigest(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

function sign(value: string) {
  const key = process.env.RV_CONVERSION_SIGNING_KEY?.trim() ?? "";
  if (!digestPattern.test(key)) throw new Error("Conversion pilot proof is unavailable");
  return createHmac("sha256", Buffer.from(key, "hex")).update(value).digest("hex");
}

export function conversionCheckoutProof(session: string, browser: unknown, price: string) {
  if (!conversionSandboxActive() || typeof browser !== "string" || !conversionIdPattern.test(browser)
    || !/^cs_test_[a-zA-Z0-9]+$/.test(session) || !/^price_[a-zA-Z0-9]+$/.test(price)) return undefined;
  const payload = [conversionDigest(session), conversionDigest(price), Math.floor(Date.now() / 1000)].join(".");
  return payload + "." + sign([browser, conversionOffer, conversionPaywall, payload].join("."));
}

export function verifyConversionCheckout(browser: string, proof: unknown) {
  if (typeof proof !== "string" || proof.length > 205 || !conversionIdPattern.test(browser)) return null;
  const [session, price, issued, signature, extra] = proof.split(".");
  if (extra !== undefined || !digestPattern.test(session) || !digestPattern.test(price)
    || !/^\d{10}$/.test(issued) || !digestPattern.test(signature)) return null;
  const age = Math.floor(Date.now() / 1000) - Number(issued);
  if (age < -30 || age > 300) return null;
  const expected = sign([browser, conversionOffer, conversionPaywall, [session, price, issued].join(".")].join("."));
  return timingSafeEqual(Buffer.from(signature, "hex"), Buffer.from(expected, "hex")) ? { session, price } : null;
}
