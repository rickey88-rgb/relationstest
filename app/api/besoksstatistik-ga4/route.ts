import { ga4ConsentVersion, neutralTrafficPayload } from "../../_analytics/ga4Neutral";
import { ga4NeutralConfiguration } from "../../_analytics/ga4Neutral.server";
import { readSmallJson } from "../../_analytics/readSmallBody.server";

export const runtime = "nodejs";
export const preferredRegion = "arn1";
export const dynamic = "force-dynamic";
const reply = (status: number) => new Response(null, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  const configuration = ga4NeutralConfiguration();
  if (!configuration) return reply(404);
  if (request.headers.get("sec-fetch-site") !== "same-origin"
    || request.headers.get("origin") !== new URL(request.url).origin
    || request.headers.has("authorization") || request.headers.has("cookie") || request.headers.has("referer")
    || request.headers.get("x-rv-external-statistics") !== ga4ConsentVersion(configuration.mode)) return reply(403);
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") return reply(400);
  let payload;
  try { payload = neutralTrafficPayload(await readSmallJson(request, 120),
    configuration.mode === "sandbox" && process.env.RV_GA4_NEUTRAL_DEBUG === "1", configuration.historical); }
  catch { return reply(400); }
  if (!payload) return reply(400);
  const destination = new URL("https://region1.google-analytics.com/mp/collect");
  destination.searchParams.set("measurement_id", configuration.measurement);
  destination.searchParams.set("api_secret", configuration.secret);
  try {
    const sent = await fetch(destination, { method: "POST", cache: "no-store", redirect: "error",
      headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload), signal: AbortSignal.timeout(2500) });
    return reply(sent.ok ? 204 : 503);
  } catch { return reply(503); }
}
