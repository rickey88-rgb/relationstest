import { controlcenterAccess } from "../../../kontrollcenter/access.server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const preferredRegion = "arn1";

const headers = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" };
const statuses = { allowed: 204, login: 401, denied: 403, unavailable: 503 } as const;

export async function GET(request: Request) {
  try {
    return new Response(null, { status: statuses[await controlcenterAccess(request)], headers });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}
