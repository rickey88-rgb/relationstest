import { controlcenterAccess } from "../../kontrollcenter/access.server";
import { readRealtimeVisits, readReport, readStatistics } from "../../kontrollcenter/data.server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const preferredRegion = "arn1";
export const maxDuration = 20;

const headers = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow", "X-Content-Type-Options": "nosniff" };

export async function GET(request: Request) {
  const reply = (body: object, status: number) => Response.json(body, { status, headers });
  const params = new URL(request.url).searchParams;
  const view = params.get("view");
  try {
    const access = await controlcenterAccess(request);
    if (access === "login") return reply({ error: "Logga in för att öppna Kontrollcenter." }, 401);
    if (access === "denied") return reply({ error: "Kontot saknar behörighet till Kontrollcenter." }, 403);
    if (access === "unavailable") return reply({ error: "Kontrollcenter är inte aktiverat i den här miljön." }, 503);
    if (view === "live") return reply({ live: await readRealtimeVisits() }, 200);
    if (view === "statistics") return reply(await readStatistics(params), 200);
    return reply(await readReport(params), 200);
  } catch (error) {
    if (error instanceof RangeError) return reply({ error: error.message }, 400);
    const errorMessage = view === "live" ? "Realtidsstatistiken är tillfälligt otillgänglig."
      : view === "statistics" ? "Trafik- och teststatistiken är tillfälligt otillgänglig."
        : "Försäljningsunderlaget är tillfälligt otillgängligt.";
    return reply({ error: errorMessage }, 503);
  }
}
