import postgres from "postgres";
import { firstPartyConsentVersion, firstPartyEnabled, firstPartyEvents } from "../../_analytics/firstParty";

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
  if (request.headers.get("sec-fetch-site") !== "same-origin"
    || (origin && origin !== "null" && origin !== new URL(request.url).origin)
    || request.headers.has("authorization") || request.headers.has("cookie") || request.headers.has("referer")
    || request.headers.get("x-rv-statistics-consent") !== firstPartyConsentVersion) return response(403);
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") return response(400);
  let body: unknown;
  try { body = await readSmallBody(request); }
  catch { return response(400); }
  if (!body || typeof body !== "object" || !("event" in body) || !("market" in body)
    || Object.keys(body).length !== 2 || !firstPartyEvents.some(event => event === body.event)
    || (body.market !== "sv" && body.market !== "no")) return response(400);
  try {
    const db = database(url);
    await db`select rv_first_party.record_count(${body.event as string}, ${body.market})`;
    return response(204);
  } catch {
    return response(503);
  }
}
