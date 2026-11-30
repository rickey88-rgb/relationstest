import { createHash } from "node:crypto";
import postgres from "postgres";
import {
  firstPartyConsentVersion, firstPartyEnabled, firstPartyEvents, landingGroups, previousFirstPartyConsentVersion,
  testStages, trafficChannels,
} from "../../_analytics/firstParty";

export const runtime = "nodejs";
export const preferredRegion = "arn1";
export const dynamic = "force-dynamic";

let sql: ReturnType<typeof postgres> | undefined;
const response = (status: number) => new Response(null, { status, headers: { "Cache-Control": "no-store" } });

async function readSmallBody(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let text = "";
  try {
    for (;;) {
      const part = await reader.read();
      if (part.done) return JSON.parse(text + decoder.decode()) as unknown;
      size += part.value.byteLength;
      if (size > 160) {
        await reader.cancel();
        return null;
      }
      text += decoder.decode(part.value, { stream: true });
    }
  } finally {
    reader.releaseLock();
  }
}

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
  const consent = request.headers.get("x-rv-statistics-consent");
  const currentConsent = consent === firstPartyConsentVersion;
  if (request.headers.get("sec-fetch-site") !== "same-origin"
    || (origin && origin !== "null" && origin !== new URL(request.url).origin)
    || request.headers.has("authorization") || request.headers.has("cookie") || request.headers.has("referer")
    || (!currentConsent && consent !== previousFirstPartyConsentVersion)) return response(403);
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") return response(400);
  let body: unknown;
  try { body = await readSmallBody(request); }
  catch { return response(400); }
  if (!body || typeof body !== "object" || Array.isArray(body) || !("event" in body)) return response(400);
  const fields = Object.keys(body).length;
  try {
    if (body.event === "visit" && currentConsent && fields === 3 && "landing" in body && "channel" in body
      && landingGroups.some(group => group === body.landing) && trafficChannels.some(channel => channel === body.channel)
      && (body.landing !== "unknown" || body.channel === "unknown")) {
      await database(url)`select rv_first_party.record_visit(${body.landing as string}, ${body.channel as string})`;
      return response(204);
    }
    if (!("market" in body) || (body.market !== "sv" && body.market !== "no")) return response(400);
    const stage = testStages.findIndex(event => event === body.event) + 1;
    if (stage && currentConsent && fields === 3 && "flow" in body && typeof body.flow === "string"
      && /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(body.flow)) {
      const digest = createHash("sha256").update(body.flow).digest("hex");
      const [result] = await database(url)<{ accepted: boolean }[]>`
        select rv_first_party.record_test_step(${digest}, ${stage}::integer, ${body.market}) as accepted
      `;
      return response(result.accepted ? 204 : 422);
    }
    if (fields === 2 && (!stage || !currentConsent) && firstPartyEvents.some(event => event === body.event)) {
      await database(url)`select rv_first_party.record_count(${body.event as string}, ${body.market})`;
      return response(204);
    }
    return response(400);
  } catch {
    return response(503);
  }
}
