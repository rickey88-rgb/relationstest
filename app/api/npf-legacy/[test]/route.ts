import { NextRequest, NextResponse } from "next/server";
import { AUTISM_RECOVERY_COOKIE, verifyAutismBrowserUnlockToken } from "../../../_lib/autismRecovery.server";
import { issueNpfLegacyGrant, legacyNpfAdmin, readNpfLegacyGrant, verifyNpfLegacyPurchase } from "../../../_lib/npfLegacyPurchase.server";
import { isNpfProduct, products, type Product } from "../../../npf-profil/config";
import { buildNpfPresentation, parseNpfAnswers } from "../../../npf-profil/presentation";

export const runtime = "nodejs";
const headers = { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer", Vary: "Cookie" };
const cookie = (test: Product) => "rv_npf_legacy_" + test;
const unavailable = () => NextResponse.json({ available: false }, { status: 404, headers });
type Context = { params: Promise<{ test: string }> };
function autismGrant(request: NextRequest, test: Product) {
  return test === "autism" && Boolean(verifyAutismBrowserUnlockToken(request.cookies.get(AUTISM_RECOVERY_COOKIE)?.value ?? null));
}
export async function GET(request: NextRequest, { params }: Context) {
  const { test } = await params;
  if (!isNpfProduct(test)) return unavailable();
  const grant = readNpfLegacyGrant(test, request.cookies.get(cookie(test))?.value);
  return NextResponse.json({ available: Boolean(grant || autismGrant(request, test)) }, { headers });
}

export async function POST(request: NextRequest, { params }: Context) {
  const { test } = await params;
  if (!isNpfProduct(test)) return unavailable();
  try {
    if (request.nextUrl.searchParams.get("issue") === "1") {
      if (!legacyNpfAdmin(request.headers.get("authorization"))) return unavailable();
      const session = (await request.json().catch(() => null))?.session;
      if (typeof session !== "string" || !await verifyNpfLegacyPurchase(test, session)) return unavailable();
      const grant = issueNpfLegacyGrant(test, session);
      return NextResponse.json({ path: products[test].path + "/test#aterstall=" + grant }, { headers });
    }
    const origin = request.headers.get("origin");
    if (origin !== request.nextUrl.origin && !(process.env.NODE_ENV === "development" && origin === "http://" + request.headers.get("host"))) return unavailable();
    const input = await request.json().catch(() => null);
    const token = typeof input?.token === "string" && input.token ? input.token : request.cookies.get(cookie(test))?.value;
    const grant = readNpfLegacyGrant(test, token);
    if (grant ? !await verifyNpfLegacyPurchase(test, grant.session) : !autismGrant(request, test)) return unavailable();
    const answers = parseNpfAnswers(input?.answers);
    const response = NextResponse.json({ available: true, ...(answers ? { presentation: buildNpfPresentation(test, answers) } : {}) }, { headers });
    if (grant && token) response.cookies.set(cookie(test), token, {
      httpOnly: true, secure: request.nextUrl.protocol === "https:", sameSite: "lax", path: "/api/npf-legacy/" + test, maxAge: grant.remaining,
    });
    return response;
  } catch { return unavailable(); }
}
