import { controlcenterAccess } from "../../kontrollcenter/access.server";
import { readReport } from "../../kontrollcenter/data.server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const preferredRegion = "arn1";

const headers = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow", "X-Content-Type-Options": "nosniff" };

export async function GET(request: Request) {
  const reply = (body: object, status: number) => Response.json(body, { status, headers });
  try {
    const access = await controlcenterAccess(request);
    if (access === "login") return reply({ error: "Logga in för att öppna Kontrollcenter." }, 401);
    if (access === "denied") return reply({ error: "Kontot saknar behörighet till Kontrollcenter." }, 403);
    if (access === "unavailable") return reply({ error: "Kontrollcenter är inte aktiverat i den här miljön." }, 503);
    return reply(await readReport(new URL(request.url).searchParams), 200);
  } catch (error) {
    if (error instanceof RangeError) return reply({ error: error.message }, 400);
    return reply({ error: "Försäljningsunderlaget är tillfälligt otillgängligt." }, 503);
  }
}
