import "server-only";
import { randomBytes } from "node:crypto";
import { db, attempt, type Attempt } from "../../_lib/testAccounts/store.server";
import { seal, unseal, secretHash, context } from "../../_lib/testAccounts/crypto.server";
import { active, notErased } from "../../_lib/testAccounts/service.server";
import { stripeClient, verifyPayment } from "../../_lib/testAccounts/payment.server";
import { guestRecoveryEnabled, normalizedPurchaseEmail, recoveryEmailHash } from "../../_lib/testAccounts/guestRecovery.server";
import { VERSION } from "./types";
import { openIqPurchase } from "./commerce.server";

type Delivery = { ciphertext: string | null; token_hash: string; token_expires_at: Date; browser_hash: string; delivered_at: Date | null };
const aad = (id: string) => "iq2-receipt-1:" + id;

/** Durable retry state contains only an encrypted access token, never test answers.
 * Stripe retries and Resend idempotency reuse the same token and message.
 * The existing explicit-POST recovery flow still verifies payment and ownership.
 */
export async function sendIqReceipt(id: string) {
  if (!guestRecoveryEnabled()) throw Error("IQ receipt unavailable");
  active();
  const row = await attempt(id);
  if (!row || row.product !== "iq_test" || row.question_version !== VERSION.questions || !["iq2-report-1","iq2-report-2"].includes(row.report_version)) throw Error("IQ receipt unavailable");
  await notErased(row.analysis_id, row.journal_identity);
  const payment=await verifyPayment(row);
  const report=openIqPurchase(unseal(row.ciphertext,context(row,row.id)));
  // A verified payment is linked to its immutable report version before the
  // email is attempted. No customer data is copied into versioned statistics.
  await db()`insert into public.iq2_verified_sales(payment_intent_id,order_version,presentation_version,report_version,paid_at,amount_minor)
    values(${payment.intentId},${report.version.order??"iq2-order-1"},${report.version.presentation??"iq2-presentation-1"},${report.version.report},${payment.purchasedAt},7900)
    on conflict(payment_intent_id) do nothing`;
  const session = await stripeClient().checkout.sessions.retrieve(row.session_id);
  const email = normalizedPurchaseEmail(session.customer_details?.email);
  const key = process.env.RESEND_API_KEY?.trim(), from = process.env.AUDHD_RECOVERY_EMAIL_FROM?.trim();
  if (!email || !key || !from) throw Error("IQ receipt unavailable");
  const digest = recoveryEmailHash(email);
  const delivery = await db().begin(async tx => {
    const locked = await tx<Attempt[]>`select * from public.test_account_attempts where id=${id} and expires_at>now() for update`;
    if (locked[0]?.browser_hash !== row.browser_hash || locked[0]?.session_id !== row.session_id) throw Error("IQ receipt unavailable");
    if ((await tx`select 1 from public.test_account_erasure_receipts where generation_id=${row.analysis_id}`).length) throw Error("IQ receipt unavailable");
    const existing = (await tx<Delivery[]>`select * from public.iq2_receipt_deliveries where attempt_id=${id} for update`)[0];
    if (existing?.delivered_at) return null;
    const saved = (await tx`select 1 from public.test_account_purchases where id=${id}`).length > 0;
    if (existing?.ciphertext && existing.browser_hash === row.browser_hash && new Date(existing.token_expires_at).getTime() > Date.now() && (unseal(existing.ciphertext,aad(id)) as {saved:boolean}).saved===saved) return existing;
    const token = randomBytes(32).toString("base64url"), hash = secretHash(token);
    const expiry = new Date(Math.min(Date.now() + 15 * 60000, new Date(row.expires_at).getTime()));
    if (!saved) {
      const grant = await tx`update public.test_guest_recovery set token_hash=${hash}, token_expires_at=${expiry}, browser_hash_at_issue=${row.browser_hash}, last_sent_at=now()
        where attempt_id=${id} and email_hash=${digest} and expires_at>now() returning attempt_id`;
      if (grant.length !== 1) throw Error("IQ receipt unavailable");
    }
    const ciphertext = seal({ token: saved ? null : token, saved }, aad(id));
    return (await tx<Delivery[]>`insert into public.iq2_receipt_deliveries(attempt_id,ciphertext,token_hash,token_expires_at,browser_hash)
      values(${id},${ciphertext},${hash},${expiry},${row.browser_hash})
      on conflict(attempt_id) do update set ciphertext=excluded.ciphertext,token_hash=excluded.token_hash,token_expires_at=excluded.token_expires_at,browser_hash=excluded.browser_hash
      returning *`)[0];
  });
  if (!delivery) return;
  const access = unseal(delivery.ciphertext!, aad(id)) as { token: string | null; saved: boolean };
  const link = access.saved ? `https://www.relationsvarning.se/mina-sidor/tester/iq/${id}` : "https://www.relationsvarning.se/mina-sidor#recover?token=" + access.token;
  const instructions = access.saved ? "Logga in med kontot där rapporten sparades." : "Tryck på Öppna min analys. Länken kan användas en gång inom 15 minuter. Konto krävs inte. Om länken har gått ut kan du begära en ny via Mina sidor inom rapportens giltighetstid.";
  // A timeout retains the exact payload. Concurrent/repeated calls share one provider idempotency key.
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST", headers: { Authorization: "Bearer " + key, "Content-Type": "application/json", "Idempotency-Key": "iq2-receipt/" + delivery.token_hash },
    body: JSON.stringify({ from, to: [email], subject: "Ditt köp av IQ 2.0 – din rapport", text: "Tack för ditt köp av IQ 2.0, 79 kr som engångsbetalning. Här öppnar du rapporten som hör till köpet.\n\n" + link + "\n\n" + instructions + "\n\nDela inte länken.\n\nsupport@relationsvarning.se" }),
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw Error("IQ receipt delivery unavailable");
  await db()`update public.iq2_receipt_deliveries set delivered_at=now(),ciphertext=null where attempt_id=${id} and token_hash=${delivery.token_hash}`;
}
