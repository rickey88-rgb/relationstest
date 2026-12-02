import postgres from "postgres";
import {
  conversionConsentVersion, conversionIdPattern, isConversionSource, swedishPilotConsentVersion,
} from "../../_analytics/conversionPilot";
import { conversionDigest, conversionSandboxStudy, verifyConversionCheckout, withinConversionWindow } from "../../_analytics/conversionPilot.server";
import { readSmallJson } from "../../_analytics/readSmallBody.server";

export const runtime = "nodejs";
export const preferredRegion = "arn1";
export const dynamic = "force-dynamic";
let sql: ReturnType<typeof postgres> | undefined;
const reply = (status: number) => new Response(null, { status, headers: { "Cache-Control": "no-store" } });
const stepCodes = ["land", "start", "complete", "paywall"];

function database(url: string) {
  if (decodeURIComponent(new URL(url).username).split(".")[0] !== "rv_conversion_writer") {
    throw new Error("Conversion requires its own role");
  }
  const ca = process.env.RV_CONVERSION_DATABASE_CA?.trim().replace(/\\n/g, "\n");
  sql ??= postgres(url, { max: 1, prepare: false, idle_timeout: 20, connect_timeout: 4,
    ssl: { rejectUnauthorized: true, ...(ca ? { ca } : {}) } });
  return sql;
}

export async function POST(request: Request) {
  const url = process.env.RV_CONVERSION_DATABASE_URL?.trim();
  const study = conversionSandboxStudy();
  if (!study || !url) return reply(404);
  if (request.headers.get("sec-fetch-site") !== "same-origin"
    || request.headers.get("origin") !== new URL(request.url).origin
    || request.headers.has("authorization") || request.headers.has("cookie") || request.headers.has("referer")
    || request.headers.get("x-rv-conversion") !== conversionConsentVersion) return reply(403);
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") return reply(400);
  let body: unknown;
  try { body = await readSmallJson(request, 300); } catch { return reply(400); }
  if (!body || typeof body !== "object" || Array.isArray(body) || !("event" in body) || typeof body.event !== "string"
    || !("browser" in body) || typeof body.browser !== "string" || !conversionIdPattern.test(body.browser)) return reply(400);
  const token = conversionDigest(body.browser);
  const keys = Object.keys(body).length;
  const stage = stepCodes.indexOf(body.event) + 1;
  try {
    if (keys === 2 && body.event === "withdraw") {
      await database(url)`select rv_conversion.withdraw(${token}, ${withinConversionWindow(study.window)})`;
      return reply(204);
    }
    if (!withinConversionWindow(study.window)) return reply(410);
    if (body.event === "enroll" && "channel" in body && isConversionSource(body.channel)) {
      const version = study.id === "sv-audhd-v1" ? swedishPilotConsentVersion : conversionConsentVersion;
      const valid = study.id === "sv-audhd-v1"
        ? keys === 5 && "adult" in body && body.adult === true && "terms" in body && body.terms === version
        : keys === 3;
      if (!valid) return reply(400);
      const end = study.window ? new Date(study.window.until).toISOString() : null;
      const [row] = await database(url)<{ accepted: boolean }[]>`
        select rv_conversion.enroll(${token}, ${body.channel}, ${study.offer}, ${study.paywall}, ${study.product}, ${study.currency}, ${version}, ${end}::timestamptz) as accepted
      `;
      return reply(row.accepted ? 204 : 422);
    }
    if (keys === 2 && stage) {
      const [row] = await database(url)<{ accepted: boolean }[]>`
        select rv_conversion.advance(${token}, ${stage}::integer, ${study.product}) as accepted
      `;
      return reply(row.accepted ? 204 : 422);
    }
    if (keys === 3 && body.event === "checkout" && "proof" in body) {
      const verified = verifyConversionCheckout(body.browser, body.proof);
      if (!verified) return reply(400);
      const [row] = await database(url)<{ accepted: boolean }[]>`
        select rv_conversion.checkout(${token}, ${verified.session}, ${verified.price}, ${study.product}, ${study.offer}, ${study.paywall}) as accepted
      `;
      return reply(row.accepted ? 204 : 422);
    }
  } catch { return reply(503); }
  return reply(400);
}
