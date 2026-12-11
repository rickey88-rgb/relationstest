import postgres from "postgres";
import { readSmallJson } from "../../_analytics/readSmallBody.server";
import {
  firstPartyEnabled, isAllowedCampaign, isProductMetricFor, productConsentVersion, siteConsentVersion, siteLandingGroups, siteTrafficChannels,
} from "../../_analytics/firstParty";

export const runtime = "nodejs";
export const preferredRegion = "arn1";
export const dynamic = "force-dynamic";

let sql: ReturnType<typeof postgres> | undefined;
const response = (status: number) => new Response(null, { status, headers: { "Cache-Control": "no-store" } });

function database(url: string) {
  if (decodeURIComponent(new URL(url).username).split(".")[0] !== "rv_first_party_writer") {
    throw new Error("Statistics requires its own role");
  }
  const ca = process.env.RV_FIRST_PARTY_DATABASE_CA?.trim().replace(/\\n/g, "\n");
  sql ??= postgres(url, { max: 1, prepare: false, idle_timeout: 20, connect_timeout: 5,
    ssl: { rejectUnauthorized: true, ...(ca ? { ca } : {}) } });
  return sql;
}

export async function POST(request: Request) {
  const url = process.env.RV_FIRST_PARTY_DATABASE_URL;
  if (!firstPartyEnabled || !url) return response(404);
  const origin = request.headers.get("origin");
  const version = request.headers.get("x-rv-statistics-consent");
  const siteChoice = version === siteConsentVersion;
  const productChoice = version === productConsentVersion;
  if (request.headers.get("sec-fetch-site") !== "same-origin"
    || (origin && origin !== "null" && origin !== new URL(request.url).origin)
    || request.headers.has("authorization") || request.headers.has("cookie") || request.headers.has("referer")
    || (!siteChoice && !productChoice)) return response(403);
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") return response(400);
  let body: unknown;
  try { body = await readSmallJson(request, 160); }
  catch { return response(400); }
  if (!body || typeof body !== "object" || Array.isArray(body) || !("event" in body)) return response(400);
  const fields = Object.keys(body).length;
  try {
    if (productChoice) {
      if (fields !== 2 || !("product" in body) || typeof body.product !== "string"
        || !isProductMetricFor(body.product, body.event)) return response(400);
      await database(url)`select rv_first_party.record_product_metric(${body.product}, ${body.event})`;
      return response(204);
    }
    if (body.event === "site_view") {
      if (fields === 1) await database(url)`select rv_first_party.record_site_view(null, null)`;
      else if ((fields === 3 || fields === 4) && "landing" in body && "channel" in body
        && siteLandingGroups.some(group => group === body.landing)
        && siteTrafficChannels.some(channel => channel === body.channel)
        && (body.landing !== "unknown" || body.channel === "unknown")) {
        if (fields === 3) await database(url)`select rv_first_party.record_site_view(${body.landing as string}, ${body.channel as string})`;
        else if ("campaign" in body && typeof body.campaign === "string"
          && isAllowedCampaign(body.campaign, body.channel)) {
          await database(url)`select rv_first_party.record_site_campaign_view(${body.landing as string}, ${body.channel as string}, ${body.campaign})`;
        } else return response(400);
      } else return response(400);
      return response(204);
    }
    return response(400);
  } catch {
    return response(503);
  }
}
