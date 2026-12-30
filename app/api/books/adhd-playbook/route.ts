import { createHash, timingSafeEqual } from "node:crypto";
import { playbookPublicSale } from "../../../_lib/playbookMode.server";
import { NextResponse } from "next/server";
import { applicationOrigin } from "../../../_lib/authConfig.server";
import { bookAccessCookieOptions } from "../../../_lib/bookAccess.server";
import { consentVersion } from "../../../_lib/adhdPlaybook";
import { readSmallJson } from "../../../_analytics/readSmallBody.server";
import { isAllowedCampaign } from "../../../_analytics/firstParty";
import { bookAccount, bookCheckoutEnabled, guestEditionAvailable, guestEditionOwned, guestBookCookieFrom, startGuestBookCheckout, playbookEdition } from "../../../_lib/overthinkingBook.server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const headers = {
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
};

function json(body: object, status = 200) {
  return NextResponse.json(body, { status, headers });
}

async function allowedBuyer(request: Request) {
  if (playbookPublicSale()) return true;
  const expected = process.env.ADHD_PLAYBOOK_TEST_EMAIL_SHA256?.trim();
  if (!expected || !/^[a-f0-9]{64}$/.test(expected)) return false;
  const account = await bookAccount(request);
  if (!account?.verifiedEmail) return false;
  const actual = createHash("sha256").update(account.verifiedEmail.trim().toLowerCase()).digest();
  return timingSafeEqual(actual, Buffer.from(expected, "hex"));
}

export async function GET(request: Request) {
  if (new URL(request.url).searchParams.get("access") === "1") {
    try { return json({ available: bookCheckoutEnabled(playbookEdition) && await allowedBuyer(request) }); }
    catch { return json({ available: false }); }
  }
  if (!guestEditionAvailable(playbookEdition)) return json({ state: "none" });
  try {
    const account = await bookAccount(request);
    if (!account) return json({ error: "sign_in" }, 401);
    return json({ state: await guestEditionOwned(account, playbookEdition) ? "ready" : "none" });
  } catch {
    return json({ error: "unavailable" }, 503);
  }
}

export async function POST(request: Request) {
  if (!bookCheckoutEnabled(playbookEdition)) return json({ error: "unavailable" }, 503);
  try {
    if (request.headers.get("origin") !== applicationOrigin()) return json({ error: "origin" }, 403);
    if (!await allowedBuyer(request)) return json({ error: "restricted" }, 403);
    if (!request.headers.get("content-type")?.startsWith("application/json")) return json({ error: "invalid" }, 400);
    const input = await readSmallJson(request, 512) as Record<string, unknown> | null;
    if (input?.consent !== consentVersion) return json({ error: "consent" }, 400);
    const channel = input.tracking === true && (input.channel === "tiktok_organic" ||
      input.channel === "tiktok_promote" || input.channel === "tiktok_paid") ? input.channel : undefined;
    const campaign = channel && typeof input.campaign === "string" &&
      isAllowedCampaign(input.campaign, channel === "tiktok_paid" ? "social" : channel) ? input.campaign : undefined;
    const guest = guestBookCookieFrom(request, playbookEdition);
    const { result, cookie } = await startGuestBookCheckout(guest, playbookEdition, null, undefined,
      { consent: consentVersion, channel, campaign });
    const response = json(result);
    if (cookie) response.cookies.set(playbookEdition.cookie, cookie, bookAccessCookieOptions());
    return response;
  } catch (error) {
    if (error instanceof SyntaxError) return json({ error: "invalid" }, 400);
    return json({ error: "unavailable" }, 503);
  }
}
