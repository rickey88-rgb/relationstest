import type Stripe from "stripe";
import postgres from "postgres";
import { identifyPaymentProduct } from "./paymentProductCatalog.server";

const completedEvents = ["checkout.session.completed", "checkout.session.async_payment_succeeded"];
const adjustmentEvents = [
  "charge.refunded", "refund.created", "refund.updated", "refund.failed",
  "charge.dispute.created", "charge.dispute.updated", "charge.dispute.closed",
  "charge.dispute.funds_withdrawn", "charge.dispute.funds_reinstated",
];
const MAX_CHECKOUTS = 250;
const MAX_EVENTS = 750;
let journalSql: ReturnType<typeof postgres> | undefined;

function journalDatabase() {
  const url = process.env.STRIPE_PAYMENT_JOURNAL_DATABASE_URL?.trim();
  if (!url) throw new Error("Stripe journal database unavailable");
  const ca = process.env.STRIPE_PAYMENT_JOURNAL_DATABASE_CA?.trim().replace(/\\n/g, "\n");
  journalSql ??= postgres(url, { max: 1, connect_timeout: 8, idle_timeout: 20, prepare: false,
    ssl: { rejectUnauthorized: true, ...(ca ? { ca } : {}) } });
  return journalSql;
}

type Adjustment = {
  id: string;
  kind: "refund" | "dispute";
  amount_minor: number;
  currency: string;
  status: string;
  created_at: string;
};
type Order = {
  intentId: string;
  sessionId: string;
  chargeId: string;
  priceIds: string[];
  productKey: string;
  amount: number;
  currency: string;
  live: boolean;
  checkoutCreated: Date;
  paidAt: Date | null;
  paidTimeSource: "stripe_event" | "balance_transaction" | null;
  observedAt: Date;
  adjustments: Adjustment[];
};
type PaidTime = Pick<Order, "paidAt" | "paidTimeSource">;
const idOf = (value: string | { id: string } | null | undefined) =>
  typeof value === "string" ? value : value?.id ?? null;
const fromStripe = (seconds: number) => new Date(seconds * 1000);

async function readOrder(
  stripe: Stripe, session: Stripe.Checkout.Session, observedAt: Date, paidEvent: Date | undefined,
): Promise<Order> {
  const intentId = idOf(session.payment_intent);
  const amount = session.amount_total;
  const currency = session.currency;
  if (!intentId || amount === null || !Number.isSafeInteger(amount) || amount <= 0 ||
      !currency || !/^[a-z]{3}$/.test(currency)) throw new Error("Invalid paid Checkout");

  const intent = await stripe.paymentIntents.retrieve(intentId, { expand: ["latest_charge.balance_transaction"] });
  const charge = intent.latest_charge;
  if (!charge || typeof charge === "string" || intent.id !== intentId || intent.livemode !== session.livemode ||
      intent.status !== "succeeded" || intent.currency !== currency || intent.amount_received !== amount ||
      idOf(charge.payment_intent) !== intentId || charge.livemode !== session.livemode ||
      !charge.paid || !charge.captured || charge.amount_captured !== amount || charge.currency !== currency) {
    throw new Error("Unverified Stripe capture");
  }

  const lines = await stripe.checkout.sessions.listLineItems(session.id, { limit: 100 });
  const ids = lines.data.map(item => idOf(item.price));
  if (lines.has_more || !ids.length || ids.some(id => !id)) throw new Error("Incomplete Stripe line items");
  const priceIds = Array.from(new Set(ids.filter((id): id is string => id !== null))).sort();
  const balance = charge.balance_transaction;
  const paidAt = paidEvent ?? (balance && typeof balance !== "string" ? fromStripe(balance.created) : null);
  const adjustments: Adjustment[] = [];
  for await (const refund of stripe.refunds.list({ payment_intent: intentId, limit: 100 })) {
    const linked = idOf(refund.payment_intent);
    if (refund.currency !== currency || (linked ? linked !== intentId : idOf(refund.charge) !== charge.id)) {
      throw new Error("Inconsistent Stripe refund");
    }
    adjustments.push({
      id: refund.id, kind: "refund", amount_minor: refund.amount, currency, status: refund.status ?? "unknown",
      created_at: fromStripe(refund.created).toISOString(),
    });
  }
  for await (const dispute of stripe.disputes.list({ payment_intent: intentId, limit: 100 })) {
    const linked = idOf(dispute.payment_intent);
    if (dispute.currency !== currency || dispute.livemode !== session.livemode ||
        (linked ? linked !== intentId : idOf(dispute.charge) !== charge.id)) {
      throw new Error("Inconsistent Stripe dispute");
    }
    adjustments.push({
      id: dispute.id, kind: "dispute", amount_minor: dispute.amount, currency, status: dispute.status,
      created_at: fromStripe(dispute.created).toISOString(),
    });
  }
  adjustments.sort((a, b) => a.id.localeCompare(b.id));
  return {
    intentId, sessionId: session.id, chargeId: charge.id, priceIds,
    productKey: identifyPaymentProduct({ priceIds, paymentLinkId: idOf(session.payment_link) }),
    amount, currency, live: session.livemode, checkoutCreated: fromStripe(session.created), paidAt,
    paidTimeSource: paidEvent ? "stripe_event" : paidAt ? "balance_transaction" : null, observedAt, adjustments,
  };
}

async function compareOrder(order: Order) {
  const rows = await journalDatabase()<{
    same_identity: boolean; same_state: boolean; paid_at: string | null; paid_time_source: PaidTime["paidTimeSource"];
  }[]>`
    select (
      stripe_checkout_session_id = ${order.sessionId} and stripe_charge_id = ${order.chargeId} and livemode = ${order.live}
    ) as same_identity, (
      stripe_price_ids = array(select jsonb_array_elements_text(${JSON.stringify(order.priceIds)}::jsonb))
      and product_key = ${order.productKey}
      and amount_minor = ${order.amount} and currency = ${order.currency}
      and checkout_created_at = ${order.checkoutCreated} and adjustments = ${JSON.stringify(order.adjustments)}::jsonb
    ) as same_state, paid_at, paid_time_source
    from public.stripe_verified_payments where stripe_payment_intent_id = ${order.intentId}
  `;
  const local = rows[0];
  if (!local) return "missing";
  if (!local.same_identity) throw new Error("Stripe order identifier conflict");
  const improvesTime = order.paidAt && (!local.paid_at || (order.paidTimeSource === "stripe_event" &&
    (local.paid_time_source !== "stripe_event" || order.paidAt.getTime() < new Date(local.paid_at).getTime())));
  return !local.same_state || improvesTime ? "different" : "matching";
}

async function saveOrder(order: Order) {
  await journalDatabase()`
    insert into public.stripe_verified_payments as journal (
      stripe_payment_intent_id, stripe_checkout_session_id, stripe_charge_id, stripe_price_ids, product_key,
      amount_minor, currency, livemode, checkout_created_at, paid_at, paid_time_source, observed_at, adjustments
    ) values (
      ${order.intentId}, ${order.sessionId}, ${order.chargeId},
      array(select jsonb_array_elements_text(${JSON.stringify(order.priceIds)}::jsonb)), ${order.productKey},
      ${order.amount}, ${order.currency}, ${order.live}, ${order.checkoutCreated},
      ${order.paidAt}, ${order.paidTimeSource}, ${order.observedAt}, ${JSON.stringify(order.adjustments)}::jsonb
    )
    on conflict (stripe_payment_intent_id) do update set
      stripe_price_ids = excluded.stripe_price_ids,
      product_key = excluded.product_key,
      amount_minor = excluded.amount_minor,
      currency = excluded.currency,
      checkout_created_at = excluded.checkout_created_at,
      paid_at = case
        when journal.paid_time_source = 'stripe_event' and excluded.paid_time_source = 'stripe_event'
          then least(journal.paid_at, excluded.paid_at)
        when journal.paid_time_source = 'stripe_event' then journal.paid_at
        when excluded.paid_time_source = 'stripe_event' then excluded.paid_at
        else coalesce(journal.paid_at, excluded.paid_at)
      end,
      paid_time_source = case
        when journal.paid_time_source = 'stripe_event' or excluded.paid_time_source = 'stripe_event' then 'stripe_event'
        else coalesce(journal.paid_time_source, excluded.paid_time_source)
      end,
      observed_at = excluded.observed_at,
      adjustments = excluded.adjustments
    where journal.observed_at <= excluded.observed_at and journal.livemode = excluded.livemode
      and journal.stripe_checkout_session_id = excluded.stripe_checkout_session_id
      and journal.stripe_charge_id = excluded.stripe_charge_id
  `;
}

function rememberPaidTime(times: Map<string, Date>, id: string, seconds: number) {
  const date = fromStripe(seconds);
  const prior = times.get(id);
  if (!prior || date < prior) times.set(id, date);
}

/** Read-only Stripe API calls. Repair writes only to the independent reporting table. */
export async function reconcileStripePaymentJournal(
  stripe: Stripe, { from, until, live, repair, readOnlyRole, deadline }: {
    from: number; until: number; live: boolean; repair: boolean; readOnlyRole: boolean; deadline: number;
  },
) {
  const [access] = await journalDatabase()<{
    rls: boolean; can_read: boolean; can_insert: boolean; can_update: boolean;
    can_write_columns: boolean; can_remove_rows: boolean;
  }[]>`
    select row_security_active('public.stripe_verified_payments'::regclass) as rls,
           has_table_privilege(current_user, 'public.stripe_verified_payments', 'SELECT') as can_read,
           has_table_privilege(current_user, 'public.stripe_verified_payments', 'INSERT') as can_insert,
           has_table_privilege(current_user, 'public.stripe_verified_payments', 'UPDATE') as can_update,
           has_any_column_privilege(current_user, 'public.stripe_verified_payments', 'INSERT, UPDATE') as can_write_columns,
           has_table_privilege(current_user, 'public.stripe_verified_payments', 'DELETE, TRUNCATE') as can_remove_rows
  `;
  if (!access?.rls || !access.can_read || access.can_remove_rows ||
      (readOnlyRole && access.can_write_columns) || (repair && (!access.can_insert || !access.can_update))) {
    throw new Error("Stripe journal role is misconfigured");
  }
  const created = { gte: from, lt: until };
  const sessions = await stripe.checkout.sessions.list({ created, limit: 100 }).autoPagingToArray({ limit: MAX_CHECKOUTS + 1 });
  const events = await stripe.events.list({
    created, types: [...completedEvents, ...adjustmentEvents, "payment_intent.succeeded"], limit: 100,
  }).autoPagingToArray({ limit: MAX_EVENTS + 1 });
  const stats = {
    sessions: sessions.length, events: events.length, captured: 0, uncharged: 0, missing: 0, differences: 0,
    unmapped: 0, undated: 0, failed: 0, outsideCheckout: 0, paidInWindow: 0,
    totalsMinor: {} as Record<string, number>, paidInWindowTotalsMinor: {} as Record<string, number>,
    truncated: sessions.length > MAX_CHECKOUTS || events.length > MAX_EVENTS,
  };
  if (stats.truncated) return stats;

  const sessionIds = new Set<string>();
  const knownIntents = new Map<string, string>();
  for (const session of sessions) {
    if (session.mode !== "payment" || session.livemode !== live) continue;
    if (session.status === "complete" && session.payment_status === "paid") sessionIds.add(session.id);
    const intentId = idOf(session.payment_intent);
    if (intentId) knownIntents.set(intentId, session.id);
  }

  const intentIds = new Set<string>();
  const paidTimes = new Map<string, Date>();
  for (const event of events) {
    if (event.livemode !== live) continue;
    if (Date.now() > deadline) return { ...stats, truncated: true };
    if (completedEvents.includes(event.type)) {
      const session = event.data.object as Stripe.Checkout.Session;
      if (session.mode === "payment" && session.payment_status === "paid") {
        sessionIds.add(session.id);
        rememberPaidTime(paidTimes, session.id, event.created);
      }
    } else if (event.type === "payment_intent.succeeded") {
      intentIds.add(event.data.object.id);
      rememberPaidTime(paidTimes, event.data.object.id, event.created);
    } else {
      const object = event.data.object as Stripe.Refund | Stripe.Dispute | Stripe.Charge;
      const chargeId = "charge" in object ? idOf(object.charge) : null;
      const intentId = idOf(object.payment_intent) ??
        (chargeId ? idOf((await stripe.charges.retrieve(chargeId)).payment_intent) : null);
      if (intentId) intentIds.add(intentId);
    }
  }
  for (const intentId of Array.from(intentIds)) {
    if (Date.now() > deadline) return { ...stats, truncated: true };
    const knownSession = knownIntents.get(intentId);
    if (knownSession) {
      sessionIds.add(knownSession);
      continue;
    }
    const matches = await stripe.checkout.sessions.list({ payment_intent: intentId, limit: 2 });
    if (matches.data.length > 1) throw new Error("Multiple sessions for Stripe PaymentIntent");
    const session = matches.data[0];
    if (session?.mode === "payment" && session.livemode === live) sessionIds.add(session.id);
    else stats.outsideCheckout += 1;
  }

  for (const sessionId of Array.from(sessionIds)) {
    if (Date.now() > deadline) return { ...stats, truncated: true };
    try {
      const observedAt = new Date();
      const session = await stripe.checkout.sessions.retrieve(sessionId);
      if (session.livemode !== live || session.mode !== "payment") throw new Error("Stripe mode mismatch");
      if (session.status !== "complete" || session.payment_status !== "paid") continue;
      if (session.amount_total === 0) {
        stats.uncharged += 1;
        continue;
      }
      const paidEvent = paidTimes.get(idOf(session.payment_intent) ?? "") ?? paidTimes.get(sessionId);
      const order = await readOrder(stripe, session, observedAt, paidEvent);
      const comparison = await compareOrder(order);
      if (comparison === "missing") stats.missing += 1;
      if (comparison === "different") stats.differences += 1;
      if (order.productKey === "unmapped") stats.unmapped += 1;
      if (!order.paidAt) stats.undated += 1;
      stats.captured += 1;
      stats.totalsMinor[order.currency] = (stats.totalsMinor[order.currency] ?? 0) + order.amount;
      const paidMillis = order.paidAt?.getTime() ?? -1;
      if (paidMillis >= from * 1000 && paidMillis < until * 1000) {
        stats.paidInWindow += 1;
        stats.paidInWindowTotalsMinor[order.currency] = (stats.paidInWindowTotalsMinor[order.currency] ?? 0) + order.amount;
      }
      if (repair) await saveOrder(order);
    } catch {
      stats.failed += 1;
    }
  }
  return stats;
}
