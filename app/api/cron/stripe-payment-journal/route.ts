import { timingSafeEqual } from "node:crypto";
import Stripe from "stripe";
import { reconcileStripePaymentHistory, reconcileStripePaymentJournal } from "../../../_lib/stripePaymentJournal.server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

const DAY = 86400;
const reply = (body: object, status: number) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET?.trim();
  const actual = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  if (!secret || expected.length !== actual.length || !timingSafeEqual(actual, expected)) {
    return reply({ error: "Unauthorized" }, 401);
  }

  const mode = process.env.STRIPE_PAYMENT_JOURNAL_MODE?.trim() || "disabled";
  if (mode === "disabled") return reply({ mode }, 200);
  if (mode !== "audit" && mode !== "repair") return reply({ error: "Invalid journal mode" }, 503);

  const live = process.env.VERCEL_ENV === "production";
  const key = process.env.STRIPE_PAYMENT_JOURNAL_KEY?.trim();
  if (!key?.startsWith(live ? "rk_live_" : "rk_test_") || !process.env.STRIPE_PAYMENT_JOURNAL_DATABASE_URL?.trim()) {
    return reply({ error: "Stripe journal configuration unavailable" }, 503);
  }

  const started = Date.now();
  const now = Math.floor(started / 1000);
  const query = new URL(request.url).searchParams;
  const history = query.get("history") === "1";
  if ((query.has("history") && !history) || (history && query.has("from"))) {
    return reply({ error: "Historical imports accept history=1 and a fixed until cutoff" }, 400);
  }
  const until = query.has("until") ? Number(query.get("until")) : now;
  const from = history ? 0 : query.has("from") ? Number(query.get("from")) : until - 3 * DAY;
  if (!Number.isSafeInteger(from) || !Number.isSafeInteger(until) || until > now || from >= until ||
      (!history && (until - from > 7 * DAY || from < now - 29 * DAY))) {
    return reply({ error: "Use a UTC interval up to seven days within the most recent 29 days" }, 400);
  }
  const requestedRepair = query.get("repair");
  if (requestedRepair !== null && requestedRepair !== "0" && requestedRepair !== "1") {
    return reply({ error: "Invalid repair parameter" }, 400);
  }
  if (requestedRepair === "1" && mode !== "repair") return reply({ error: "Journal repair is disabled" }, 403);
  if (history && requestedRepair === "1" && !query.has("until")) {
    return reply({ error: "Historical repair requires an explicit until cutoff" }, 400);
  }
  const repair = mode === "repair" &&
    (requestedRepair === "1" || (!history && requestedRepair === null && !query.has("from") && !query.has("until")));

  try {
    const stripe = new Stripe(key, { timeout: 6000, maxNetworkRetries: 1 });
    const options = { until, live, repair, readOnlyRole: mode === "audit", deadline: started + 230_000 };
    if (history) {
      const stats = await reconcileStripePaymentHistory(stripe, options);
      console.info(JSON.stringify({ event: "stripe_payment_journal_history", live, repair, until, ...stats }));
      return reply({ mode, history, repair, until, ...stats },
        stats.failed || stats.truncated || (repair && !stats.applied) ? 503 : 200);
    }
    const stats = await reconcileStripePaymentJournal(stripe, { ...options, from });
    const incomplete = stats.failed > 0 || stats.truncated || (repair && stats.unmapped > 0);
    const diagnostic = { event: "stripe_payment_journal_reconciled", live, repair, from, until, ...stats };
    if (incomplete || stats.unmapped || stats.undated || (!repair && (stats.missing || stats.differences))) {
      console.warn(JSON.stringify(diagnostic));
    } else {
      console.info(JSON.stringify(diagnostic));
    }
    return reply({ mode, repair, from, until, ...stats }, incomplete ? 503 : 200);
  } catch {
    console.error(JSON.stringify({ event: "stripe_payment_journal_failed", live, history, repair, from, until }));
    return reply({ error: "Stripe journal reconciliation failed" }, 503);
  }
}
