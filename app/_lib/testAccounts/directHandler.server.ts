import { ipipEnabled, ipipCapabilities, isIpip, prepareIpip, ipipAmount } from "../../persona/_ipip/commerce.server";
import { verifiedNpfPresentation } from "../../npf-profil/verified.server";
import { randomBytes, timingSafeEqual } from "node:crypto";
import { accountPortalEnabled } from "../accountGate.server";
import { runCleanupScope } from "../accountCleanupScope.server";
import { adapter, registeredAdapters, flags, consentVersion } from "./adapter";
import { paymentConfig, stripeClient } from "./payment.server";
import { npfCurrentPrice } from "../../_content/npfPricing";
import * as store from "./store.server";
import * as service from "./service.server";
import { cleanup, health } from "./operations.server";
import { describeAnswers } from "./answerDescriptions";
import { directIdentity } from "./directAuth.server";
import { guestProcessingConsentVersion } from "./consent";
import { directStripeWebhook } from "./directWebhook.server";
import { guestRecoveryEnabled, requestGuestRecovery, redeemGuestRecovery } from "./guestRecovery.server";
import { conversionCheckoutProof, conversionSandboxStudy } from "../../_analytics/conversionPilot.server";

const defaults = { adapter, registeredAdapters, flags, paymentConfig, stripeClient, store, service, cleanup, health, describeAnswers, directIdentity };
const neutral = { error: "Åtgärden kunde inte genomföras. Försök igen från Mina sidor." };
async function boundedJson(request: Request) {
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) throw new Error("Invalid request");
  const reader = request.body?.getReader(); if (!reader) throw new Error("Invalid request");
  const chunks: Uint8Array[] = []; let length = 0;
  try {
    for (;;) { const part = await reader.read(); if (part.done) break; length += part.value.length; if (length > 16384) { await reader.cancel(); throw new Error("Invalid request"); } chunks.push(part.value); }
  } finally { reader.releaseLock(); }
  const bytes = new Uint8Array(length); let position = 0;
  for (const chunk of chunks) { bytes.set(chunk, position); position += chunk.length; }
  const body: unknown = JSON.parse(new TextDecoder().decode(bytes));
  if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("Invalid request");
  return body as Record<string, unknown>;
}
function cronAuthorized(request: Request) {
  const secret = process.env.CRON_SECRET ?? "";
  const actual = Buffer.from(request.headers.get("authorization") ?? ""), expected = Buffer.from("Bearer " + secret);
  return secret.length >= 32 && actual.length === expected.length && timingSafeEqual(actual, expected);
}
/** Standard Web Request/Response only. No Next imports, response proxy or sensitive logging. */
export function directCustomerHandler(overrides: Partial<typeof defaults> = {}) {
  const d = { ...defaults, ...overrides };
  return async (request: Request): Promise<Response> => {
    const origin = request.headers.get("origin");
    const allowed = process.env.TEST_ACCOUNTS_SITE_ORIGIN ?? "https://www.relationsvarning.se";
    // The operator may enable one protected deployment for authenticated report reads.
    const revision = process.env.TEST_ACCOUNTS_REPORT_PREVIEW_ORIGIN?.trim() ?? "";
    const revisionRead = origin !== allowed && origin === revision && /^https:\/\/[a-z0-9-]+\.vercel\.app$/.test(revision);
    const cors: Record<string, string> = origin && (origin === allowed || revisionRead) ? { "Access-Control-Allow-Origin": origin, Vary: "Origin" } : {};
    const respond = (body: unknown, status = 200) => Response.json(body, { status, headers: {
      ...cors, "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer", "X-Content-Type-Options": "nosniff",
    } });
    if (process.env.SB_REGION && process.env.SB_REGION !== "eu-central-1") return respond(neutral, 503);
    if(new URL(request.url).pathname.endsWith("/iq2-calibration")){
      const key=process.env.IQ2_CONTROL_CENTER_KEY??"",actual=Buffer.from(request.headers.get("authorization")??""),expected=Buffer.from("Bearer "+key);
      if(request.method!=="POST"||key.length!==43||actual.length!==expected.length||!timingSafeEqual(actual,expected)||process.env.IQ2_CALIBRATION_ENABLED!=="true")return respond(neutral,404);
      try{
        const body=await boundedJson(request);
        const {calibrationSessions,calibrationSummary}=await import("../../iq-test/iq2/calibration.server");
        const filter={questions:typeof body.questions==="string"?body.questions:undefined,model:typeof body.model==="string"?body.model:undefined,design:typeof body.design==="string"?body.design:undefined};
        return respond(calibrationSummary(await calibrationSessions(),Array.isArray(body.items)?body.items:undefined,filter));
      }catch{return respond(neutral,503);}
    }
    if (new URL(request.url).pathname.endsWith("/stripe-webhook")) {
      try { return await directStripeWebhook(request, d.stripeClient()); } catch { return respond(neutral, 503); }
    }
    // Cron authority never opens customer APIs and carries no customer payload.
    const jobPath = new URL(request.url).pathname;
    if (jobPath.endsWith("/cleanup") || jobPath.endsWith("/health")) {
      if (request.method !== "POST" || !cronAuthorized(request)) return respond(neutral, 404);
      try {
        if (jobPath.endsWith("/health")) { const healthy = await runCleanupScope("tests", () => d.health()); return respond({ healthy }, healthy ? 200 : 503); }
        await runCleanupScope("tests", () => d.cleanup()); return respond({ ok: true });
      }
      catch { return respond(neutral, 503); }
    }
    if (origin !== allowed && !revisionRead) return respond(neutral, 403);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: {
      ...cors, "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "authorization, content-type, x-test-possession, x-region",
      "Access-Control-Max-Age": "600",
    } });
    if (request.method !== "POST") return respond(neutral, 405);
    if (process.env.DIRECT_CUSTOMER_TESTS_ENABLED !== "true" || !accountPortalEnabled()) return respond(neutral, 503);
    try {
      const body = await boundedJson(request);
      const action = body.action;
      if (revisionRead && action !== "list" && action !== "open") return respond(neutral, 403);
      if (action === "iq2" && origin === allowed) {
        const { iq2EdgeAttempt } = await import("../../iq-test/iq2/edge-attempt.server");
        return iq2EdgeAttempt(body, allowed, respond);
      }
      if (action === "capabilities") return respond({ tests: d.registeredAdapters().map(model => {
        const price = npfCurrentPrice(model.product);
        const enabled = d.flags(model.product);
        let checkout = enabled.checkout && enabled.save && enabled.read;
        if (price && checkout) {
          try { checkout = d.paymentConfig(model.product).price === price.priceId; }
          catch { checkout = false; }
        }
        return {
        product: model.product, slug: model.slug, title: model.title, questionVersion: model.questionVersion, reportVersion: model.reportVersion,
          ...(price ? { amount: model.amount } : {}),
        ...(model.product === "persona_test" && process.env.TEST_ACCOUNTS_PERSONA_V61_ENABLED === "true" ? { additionalReportVersions: ["persona-report-v61-release1","persona-report-v61-release2"] } : {}),
        ...(model.product === "persona_test" && process.env.TEST_ACCOUNTS_PERSONA_V61_ONLY === "true" ? {
          checkoutReportVersions: process.env.TEST_ACCOUNTS_PERSONA_V61_ENABLED === "true" ? ["persona-report-v61-release1","persona-report-v61-release2"] : [],
        } : {}),
          ...(model.product === "persona_test" && ipipEnabled() ? ipipCapabilities() : {}),
          checkout,
        };
      }), consentVersion, guestRecovery: guestRecoveryEnabled() });
      if (action === "recovery-request") {
        if (!guestRecoveryEnabled()) return respond(neutral, 503);
        try { await requestGuestRecovery(body.email, body.purchase); }
        catch { console.error(JSON.stringify({event:"guest_recovery_request_failed"})); }
        return respond({ requested: true }, 202); // Identical for unknown, expired, owned, throttled and matching email.
      }
      if (action === "recovery-redeem") return respond(await redeemGuestRecovery(body.token));
      if (!["checkout", "guest", "save", "list", "open", "delete"].includes(String(action))) return respond(neutral, 404);
      // Non-guest actions verify Auth BEFORE looking at IDs, data or purchase ownership.
      const identity = action === "checkout" || action === "guest" ? null : await d.directIdentity(request.headers.get("authorization"));
      if (action !== "checkout" && action !== "guest" && !identity) return respond(neutral, 401);
      if (action === "list") { d.service.active(); return respond({ purchases: await d.store.list(identity!.userId) }); }
      const product = typeof body.product === "string" ? body.product : "";
      const model = d.adapter(product);
      const enabled = d.flags(product);
      if (action === "checkout") {
        if (!enabled.checkout || !enabled.save || !enabled.read) return respond(neutral, 503);
        if (npfCurrentPrice(product) && body.expectedAmount !== model.amount) return respond(neutral, 409);
        if (body.consent !== guestProcessingConsentVersion) return respond(neutral, 400);
        if (!await d.health()) return respond(neutral, 503); // do not sell a new account-saving flow during a known cleanup outage
        const isV61 = product === "persona_test" && ["persona-report-v61-release1","persona-report-v61-release2"].includes(String((body.payload as { reportVersion?: unknown } | null)?.reportVersion));
        const ipip = isIpip(product, (body.payload as {reportVersion?:unknown} | null)?.reportVersion);
        if (product === "persona_test" && ipipEnabled() !== ipip) return respond(neutral, 503);
        if (product === "persona_test" && process.env.TEST_ACCOUNTS_PERSONA_V61_ONLY === "true" && !isV61 && !ipip) return respond(neutral, 503);
        if (ipip && body.expectedAmount !== ipipAmount) return respond(neutral, 409);
        if (ipip) prepareIpip(body.payload);
        else if (isV61) (await import("./personaV61Commerce.server")).prepareV61Checkout(body.payload);
        else model.parse(body.payload); // complete versioned answers; paid/email/owner fields are not purchase proof
        const config = d.paymentConfig(product), stripe = d.stripeClient();
        const live = config.live !== false;
        // Only the isolated integration harness injects a test payment configuration.
        if (!live && (process.env.VERCEL_ENV !== "preview" || conversionSandboxStudy()?.product !== product
          || !overrides.paymentConfig || !overrides.stripeClient)) throw new Error("Sandbox checkout unavailable");
        const price = await stripe.prices.retrieve(config.price);
        if (price.livemode !== live || !price.active || price.type !== "one_time" || price.unit_amount !== (ipip ? ipipAmount : model.amount) || price.currency !== "sek") throw new Error("Price unavailable");
        const supplied = request.headers.get("x-test-possession") ?? "";
        const secret = /^[A-Za-z0-9_-]{43}$/.test(supplied) ? supplied : randomBytes(32).toString("base64url");
        const id = await d.store.createAttempt(product, body.payload, secret, config.price, guestProcessingConsentVersion);
        // Identifiers are in a fragment: the Vercel HTTP request never receives them.
        const session = await stripe.checkout.sessions.create({ mode: "payment", client_reference_id: "ta:" + id,
          metadata: { rv_flow: "direct_customer_v1" }, payment_intent_data: { metadata: { rv_flow: "direct_customer_v1" } },
          line_items: [{ price: config.price, quantity: 1 }], allow_promotion_codes: false,
          success_url: allowed + "/mina-sidor#attempt=" + id, cancel_url: allowed + (isV61 ? "/persona-v61" : model.testPath ?? "/" + model.slug + "-test/test") + (product === "adhd_test" || product === "autism_test" ? "?checkout=cancelled" : ""),
          expires_at: Math.floor(Date.now() / 1000) + 1800,
        }, { idempotencyKey: "test-account:" + id });
        if (session.livemode !== live || !session.url || new URL(session.url).origin !== "https://checkout.stripe.com"
          || (!live && session.client_reference_id !== "ta:" + id)) throw new Error("Checkout unavailable");
        await d.store.bindCheckout(id, session.id);
        let proof;
        if (!live && body.conversionBrowser) {
          try { proof = conversionCheckoutProof(session.id, body.conversionBrowser, config.price, product); }
          catch { /* Optional measurement cannot affect checkout. */ }
        }
        return respond({ id, secret, url: session.url, ...(proof ? { conversionProof: proof } : {}) }, 201);
      }
      const id = typeof body.id === "string" ? body.id : "";
      if (!d.store.validId(id)) return respond(neutral, 404);
      if (action === "delete") { await d.service.remove(id, identity!.userId); return respond({ deleted: true }); }
      if (action === "save") {
        await d.service.save(id, request.headers.get("x-test-possession") ?? "", identity!.userId, typeof body.consent === "string" ? body.consent : "", product);
        return respond({ saved: true });
      }
      if (action === "guest" && !enabled.read) return respond(neutral, 503);
      const entry = action === "guest"
        ? await d.service.guestForProduct(id, request.headers.get("x-test-possession") ?? "", product)
        : await d.service.openEntryForProduct(id, identity!.userId, product);
      const data = entry.data as { answers: number[] };
      const presentation = verifiedNpfPresentation(product, data);
      const iq2 = product === "iq_test" && entry.row.question_version === "iq2-questions-1" && ["iq2-report-1","iq2-report-2"].includes(entry.row.report_version);
      return respond({ product, title: model.title, result: entry.result, ...(presentation ? { presentation } : {}), answers: iq2 ? [] : d.describeAnswers(product, data.answers, entry.row.question_version, entry.row.report_version), expiresAt: entry.row.expires_at });
    } catch {
      // No provider messages, bodies, tokens, answers or identifiers in logs or error responses.
      return respond(neutral, 503);
    }
  };
}
