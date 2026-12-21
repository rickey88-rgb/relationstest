import { createHmac, timingSafeEqual } from "node:crypto";
import { npfPrices, npfReportAmount } from "../_content/npfPricing";
import { products, type Product } from "../npf-profil/config";
import { paymentProductCatalog } from "./paymentProductCatalog.server";
import { stripeClient } from "./testAccounts/payment.server";

const key = () => process.env.NPF_LEGACY_RECOVERY_SECRET?.trim() ?? "";
const maxAge = 7 * 86400;
const idOf = (value: string | { id: string } | null | undefined) => typeof value === "string" ? value : value?.id;
const liveSession = (id: string) => /^cs_live_[A-Za-z0-9]{1,140}$/.test(id);

function equal(a: string, b: string) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}
export function legacyNpfAdmin(authorization: string | null) {
  const secret = process.env.NPF_LEGACY_RECOVERY_ADMIN_SECRET?.trim() ?? "";
  return secret.length >= 32 && Boolean(authorization && equal(authorization, "Bearer " + secret));
}
function sign(body: string) { return createHmac("sha256", key()).update("npf-legacy-v1." + body).digest("base64url"); }

export function issueNpfLegacyGrant(test: Product, session: string) {
  if (key().length < 32 || !liveSession(session)) throw new Error("Historical recovery unavailable");
  const until = Math.floor(Date.now() / 1000) + maxAge;
  const body = Buffer.from(JSON.stringify({ test, session, until })).toString("base64url");
  return body + "." + sign(body);
}
export function readNpfLegacyGrant(test: Product, token?: string) {
  if (!token || token.length > 420 || key().length < 32) return null;
  const [body, signature, extra] = token.split(".");
  if (!body || !signature || extra !== undefined || !equal(signature, sign(body))) return null;
  try {
    const value = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    return value.test === test && typeof value.session === "string" && liveSession(value.session) && Number.isInteger(value.until) && value.until > Date.now() / 1000
      ? { session: value.session as string, remaining: Math.floor(value.until - Date.now() / 1000) } : null;
  } catch { return null; }
}

export async function verifyNpfLegacyPurchase(test: Product, sessionId: string) {
  if (!liveSession(sessionId)) return false;
  const stripe = stripeClient();
  const session = await stripe.checkout.sessions.retrieve(sessionId);
  const paymentLink = idOf(session.payment_link);
  const intentId = idOf(session.payment_intent);
  if (session.id !== sessionId || !paymentLink || !intentId || session.client_reference_id?.startsWith("ta:") || session.livemode !== true || session.mode !== "payment"
    || session.status !== "complete" || session.payment_status !== "paid" || session.currency !== "sek") return false;
  const lines = await stripe.checkout.sessions.listLineItems(sessionId, { limit: 2 });
  const price = lines.data[0]?.price;
  if (lines.has_more || lines.data.length !== 1 || lines.data[0].quantity !== 1 || !price || price.currency !== "sek") return false;
  const product = products[test].id;
  const prices = npfPrices[product];
  const knownPair = [prices.current, prices.previous].some(item => price.id === item.priceId && paymentLink === item.paymentLinkId);
  const catalog = paymentProductCatalog()[product];
  if (!knownPair && !(catalog?.priceIds.includes(price.id) && catalog.paymentLinkIds.includes(paymentLink))) return false;
  const amount = npfReportAmount(product, price.id, prices.current.amount);
  if (session.amount_total !== amount || lines.data[0].amount_total !== amount) return false;
  const intent = await stripe.paymentIntents.retrieve(intentId, { expand: ["latest_charge"] });
  if (intent.id !== intentId || !intent.livemode || intent.currency !== "sek" || intent.status !== "succeeded" || intent.amount !== amount || intent.amount_received !== amount) return false;
  const charge = typeof intent.latest_charge === "string" ? await stripe.charges.retrieve(intent.latest_charge) : intent.latest_charge;
  if (!charge?.livemode || !charge.paid || !charge.captured || charge.amount !== amount || charge.currency !== "sek"
    || idOf(charge.payment_intent) !== intentId || charge.refunded || charge.amount_refunded > 0 || charge.disputed) return false;
  return (await stripe.disputes.list({ payment_intent: intentId, limit: 1 })).data.length === 0;
}
