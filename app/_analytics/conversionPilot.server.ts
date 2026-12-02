import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { conversionIdPattern, conversionPilotEnabled, conversionStudies, isConversionStudy, swedishPilotDays } from "./conversionPilot";

const digestPattern = /^[a-f0-9]{64}$/;

export function conversionSandboxStudy() {
  const id = process.env.RV_CONVERSION_SANDBOX_STUDY ?? "no-audhd-v1";
  if (!conversionPilotEnabled || process.env.VERCEL_ENV !== "preview"
    || process.env.RV_CONVERSION_MODE !== "sandbox" || !isConversionStudy(id)
    || (id === "no-audhd-v1" && process.env.NORWAY_CHECKOUT_MODE !== "test")) return null;
  const start = process.env.RV_CONVERSION_SANDBOX_START?.trim() ?? "";
  const startsAt = Date.parse(start);
  if (id === "sv-audhd-v1" && (!Number.isFinite(startsAt) || new Date(startsAt).toISOString() !== start)) return null;
  const window = id === "sv-audhd-v1" ? { from: startsAt, until: startsAt + swedishPilotDays * 86_400_000 } : null;
  return { id, ...conversionStudies[id], window };
}

export function conversionSandboxActive() { return Boolean(conversionSandboxStudy()); }

export function withinConversionWindow(window: { from: number; until: number } | null, now = Date.now()) {
  return !window || (now >= window.from && now < window.until);
}

export function conversionDigest(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

function sign(value: string) {
  const key = process.env.RV_CONVERSION_SIGNING_KEY?.trim() ?? "";
  if (!digestPattern.test(key)) throw new Error("Conversion pilot proof is unavailable");
  return createHmac("sha256", Buffer.from(key, "hex")).update(value).digest("hex");
}

export function conversionCheckoutProof(session: string, browser: unknown, price: string, product = "audhd_test_no") {
  const study = conversionSandboxStudy();
  if (study?.product !== product || !withinConversionWindow(study.window) || typeof browser !== "string" || !conversionIdPattern.test(browser)
    || !/^cs_test_[a-zA-Z0-9]+$/.test(session) || !/^price_[a-zA-Z0-9]+$/.test(price)) return undefined;
  const payload = [conversionDigest(session), conversionDigest(price), Math.floor(Date.now() / 1000)].join(".");
  return payload + "." + sign([browser, study.id, study.product, study.currency, study.offer, study.paywall, payload].join("."));
}

export function verifyConversionCheckout(browser: string, proof: unknown) {
  const study = conversionSandboxStudy();
  if (!study || !withinConversionWindow(study.window) || typeof proof !== "string" || proof.length > 205 || !conversionIdPattern.test(browser)) return null;
  const [session, price, issued, signature, extra] = proof.split(".");
  if (extra !== undefined || !digestPattern.test(session) || !digestPattern.test(price)
    || !/^\d{10}$/.test(issued) || !digestPattern.test(signature)) return null;
  const age = Math.floor(Date.now() / 1000) - Number(issued);
  if (age < -30 || age > 300) return null;
  const expected = sign([browser, study.id, study.product, study.currency, study.offer, study.paywall, session, price, issued].join("."));
  return timingSafeEqual(Buffer.from(signature, "hex"), Buffer.from(expected, "hex")) ? { session, price } : null;
}
