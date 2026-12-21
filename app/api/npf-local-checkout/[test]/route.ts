import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { isNpfProduct, npfLocalReview, products, type Product } from "../../../npf-profil/config";
import { buildNpfPresentation, parseNpfAnswers } from "../../../npf-profil/presentation";

type Attempt = { test: Product; paid: boolean; expires: number; answers: number[] };
const state = globalThis as typeof globalThis & { npfLocalAttempts?: Map<string, Attempt> };
const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
const age = 1800;
type Context = { params: Promise<{ test: string }> };
const unavailable = () => NextResponse.json({ restored: false }, { status: 404, headers });
function local(request: NextRequest) {
  return npfLocalReview && /^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/.test(request.headers.get("host") ?? "");
}
const sameOrigin = (request: NextRequest) => request.headers.get("origin") === "http://" + request.headers.get("host");
const cookie = (test: Product) => "rv_npf_local_" + test;
function tokenFor(request: NextRequest, test: Product) { return request.cookies.get(cookie(test))?.value ?? ""; }
function attemptFor(request: NextRequest, test: Product) {
  const match = state.npfLocalAttempts?.get(tokenFor(request, test));
  return match?.test === test && match.expires > Date.now() ? match : null;
}

export async function GET(request: NextRequest, { params }: Context) {
  const { test } = await params;
  if (!local(request) || !isNpfProduct(test)) return unavailable();
  const attempt = attemptFor(request, test);
  return attempt?.paid ? NextResponse.json({ presentation: buildNpfPresentation(test, attempt.answers) }, { headers }) : unavailable();
}

export async function POST(request: NextRequest, { params }: Context) {
  const { test } = await params;
  if (!local(request) || !sameOrigin(request) || !isNpfProduct(test)) return unavailable();
  if (request.nextUrl.searchParams.get("confirm") === "1") {
    const attempt = attemptFor(request, test);
    if (!attempt) return unavailable();
    attempt.paid = true;
    return new NextResponse(null, { status: 303, headers: { ...headers, Location: products[test].path + "/test" } });
  }
  const input = await request.json().catch(() => null);
  const answers = input?.consent === true && parseNpfAnswers(input.answers);
  if (!answers) return NextResponse.json({ prepared: false }, { status: 400, headers });
  const attempts = state.npfLocalAttempts ??= new Map();
  for (const [key, value] of attempts) if (value.expires <= Date.now()) attempts.delete(key);
  attempts.delete(tokenFor(request, test));
  if (attempts.size >= 100) return NextResponse.json({ prepared: false }, { status: 503, headers });
  const token = randomBytes(32).toString("base64url");
  attempts.set(token, { test, paid: false, answers, expires: Date.now() + age * 1000 });
  const response = NextResponse.json({ prepared: true }, { headers });
  response.cookies.set(cookie(test), token, { httpOnly: true, sameSite: "strict", path: "/api/npf-local-checkout/" + test, maxAge: age });
  return response;
}
export async function DELETE(request: NextRequest, { params }: Context) {
  const { test } = await params;
  if (!local(request) || !sameOrigin(request) || !isNpfProduct(test)) return unavailable();
  state.npfLocalAttempts?.delete(tokenFor(request, test));
  const response = new NextResponse(null, { status: 204, headers });
  response.cookies.set(cookie(test), "", { path: "/api/npf-local-checkout/" + test, maxAge: 0 });
  return response;
}
