import postgres from "postgres";
import { testConfig } from "../_analytics/config";
import { npfPrices } from "../_content/npfPricing";
import { BOOK_CATALOG } from "../_lib/bookCatalog";
import { NORWEGIAN_BOOK } from "../_lib/norwegianBook";
import { directIdentity } from "../_lib/testAccounts/directAuth.server";
import { authenticatedUser } from "../_lib/authSession.server";
import { selectPeriods, stockholmDay, type AdjustmentDay, type Product, type Report, type SalesDay } from "./report";

let sql: ReturnType<typeof postgres> | undefined;
const productNames: Record<string, Product> = {
  ...Object.fromEntries(Object.entries(testConfig).map(([key, value]) => [key, { name: value.name, type: "test" }])),
  ...Object.fromEntries(BOOK_CATALOG.map(book => ["product" in book ? book.product : book.id.replaceAll("-", "_"), { name: book.title, type: "book" }])),
  [NORWEGIAN_BOOK.product]: { name: NORWEGIAN_BOOK.title, type: "book" },
  persona_test: { name: "PERSONA", type: "test" },
  unmapped: { name: "Okänd produkt", type: "unknown" },
};

export async function controlcenterAccess(request: Request) {
  const users = (process.env.RV_CONTROLCENTER_ADMIN_USER_IDS ?? "").toLowerCase().split(/[,\s]+/).filter(Boolean);
  if (!users.length) return "unavailable";
  const bearer = request.headers.get("authorization");
  const identity = bearer ? await directIdentity(bearer) : null;
  if (bearer) return identity && users.includes(identity.userId.toLowerCase()) ? "allowed" : identity ? "denied" : "login";
  const user = request.headers.has("cookie") ? await authenticatedUser() : null;
  if (!user || user.is_anonymous || !user.email_confirmed_at) return "login";
  return users.includes(user.id.toLowerCase()) ? "allowed" : "denied";
}

function database() {
  const url = process.env.RV_CONTROLCENTER_DATABASE_URL?.trim();
  if (!url) throw new Error("Controlcenter database unavailable");
  const ca = process.env.RV_CONTROLCENTER_DATABASE_CA?.trim().replace(/\\n/g, "\n");
  const username = decodeURIComponent(new URL(url).username).split(".")[0];
  if (username !== "rv_controlcenter_reader") throw new Error("Controlcenter requires its reporting role");
  sql ??= postgres(url, { max: 1, prepare: false, idle_timeout: 20, connect_timeout: 6,
    ssl: { rejectUnauthorized: true, ...(ca ? { ca } : {}) } });
  return sql;
}

export async function readReport(params: URLSearchParams): Promise<Report> {
  const db = database();
  const today = stockholmDay();
  const [bounds] = await db<{ first_day: string | null; observed_at: Date | null }[]>`
    select min(day)::text as first_day, max(observed_at) as observed_at from rv_controlcenter.sales_daily
  `;
  const { period, comparison } = selectPeriods(params, today, bounds.first_day);
  const verifiedPrices = Object.values(npfPrices).flatMap(item => [item.previous.priceId, item.current.priceId]);
  const [sales, adjustments, evidence] = await Promise.all([
    db<SalesDay[]>`
      select day::text, product_key as product, upper(currency) as currency,
             orders::float8 as orders, gross_minor::float8 as gross
      from rv_controlcenter.sales_daily
      where day between ${period.from}::date and ${period.to}::date
         or day between ${comparison.from}::date and ${comparison.to}::date
      order by day
    `,
    db<AdjustmentDay[]>`
      select day::text, product_key as product, upper(currency) as currency, kind, status,
             quantity::float8 as count, amount_minor::float8 as amount
      from rv_controlcenter.adjustments_daily
      where day between ${period.from}::date and ${period.to}::date
         or day between ${comparison.from}::date and ${comparison.to}::date
      order by day
    `,
    db<{ price_id: string; first_day: string }[]>`
      select price_id, first_day::text from rv_controlcenter.price_evidence
      where currency = 'sek' and price_id = any(${db.array(verifiedPrices)}::text[])
    `,
  ]);
  const observedPrices = new Map(evidence.map(row => [row.price_id, row.first_day]));
  const prices = Object.entries(npfPrices).flatMap(([key, data]) => {
    const firstObserved = observedPrices.get(data.current.priceId);
    return firstObserved && observedPrices.has(data.previous.priceId) && firstObserved >= period.from && firstObserved <= period.to
      ? [{ product: key, currency: "SEK", previous: data.previous.amount, current: data.current.amount, firstObserved }]
      : [];
  });
  return { today, period, comparison, firstDay: bounds.first_day, observedAt: bounds.observed_at?.toISOString() ?? null,
    products: productNames, sales, adjustments, prices };
}
