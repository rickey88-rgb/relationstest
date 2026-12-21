import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { checkoutMarket, marketCookie, type Market } from "../../_content/market";
import { parseAudhdCheckoutAnswers, type AudhdCheckoutAnswers } from "../../_lib/audhdCheckoutAttempt.server";
import { audhdPremiumResponse } from "../../_lib/audhdPremiumResponse.server";
import { audhdCustomer, audhdLocalCheckout } from "../../audhd-test/customer/config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Attempt = { market: Market; expires: number; paid: boolean; answers: AudhdCheckoutAnswers };
const age = 30 * 60;
const cookieName = "audhd_local_checkout";
const dev = globalThis as typeof globalThis & { audhdLocalAttempts?: Map<string, Attempt> };
const headers = { "Cache-Control": "private, no-store" };

function allowed(request: NextRequest) {
  const host = request.headers.get("host") ?? "";
  return audhdLocalCheckout && /^(?:127\.0\.0\.1|localhost|\[::1\])(?::\d+)?$/.test(host);
}

function active(request: NextRequest, market: Market) {
  const token = request.cookies.get(marketCookie(cookieName, market))?.value ?? "";
  const attempt = dev.audhdLocalAttempts?.get(token);
  return attempt?.market === market && attempt.expires > Date.now() ? attempt : null;
}

function unavailable() {
  return NextResponse.json({ restored: false }, { status: 404, headers });
}

export async function GET(request: NextRequest) {
  if (!allowed(request)) return unavailable();
  const market = checkoutMarket(request);
  const attempt = active(request, market);
  return attempt?.paid ? audhdPremiumResponse(attempt.answers, market) : unavailable();
}

export async function POST(request: NextRequest) {
  if (!allowed(request) || request.headers.get("origin") !== "http://" + request.headers.get("host")) return unavailable();
  const market = checkoutMarket(request);
  const routes = audhdCustomer(market);
  if (request.nextUrl.searchParams.get("confirm") === "1") {
    const attempt = active(request, market);
    if (!attempt) return unavailable();
    attempt.paid = true;
    return new NextResponse(null, { status: 303, headers: { ...headers, Location: routes.test } });
  }
  const answers = parseAudhdCheckoutAnswers(await request.json().catch(() => null));
  if (!answers) return NextResponse.json({ prepared: false }, { status: 400, headers });
  const attempts = dev.audhdLocalAttempts ??= new Map();
  for (const [token, attempt] of attempts) if (attempt.expires <= Date.now()) attempts.delete(token);
  if (attempts.size >= 128) return NextResponse.json({ prepared: false }, { status: 503, headers });
  const previous = request.cookies.get(marketCookie(cookieName, market))?.value;
  if (previous) attempts.delete(previous);
  const token = randomBytes(32).toString("base64url");
  attempts.set(token, { market, expires: Date.now() + age * 1000, paid: false, answers });
  const response = NextResponse.json({ prepared: true }, { headers });
  response.cookies.set(marketCookie(cookieName, market), token, { httpOnly: true, sameSite: "strict", path: "/api/audhd-dev-checkout", maxAge: age });
  return response;
}

export async function DELETE(request: NextRequest) {
  if (!allowed(request) || request.headers.get("origin") !== "http://" + request.headers.get("host")) return unavailable();
  const name = marketCookie(cookieName, checkoutMarket(request));
  const token = request.cookies.get(name)?.value;
  if (token) dev.audhdLocalAttempts?.delete(token);
  const response = new NextResponse(null, { status: 204, headers });
  response.cookies.set(name, "", { path: "/api/audhd-dev-checkout", maxAge: 0 });
  return response;
}
