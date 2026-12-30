import { createHash } from "node:crypto";
import { readSmallJson } from "../../../../_analytics/readSmallBody.server";
import { applicationOrigin, validLoginEmail } from "../../../../_lib/authConfig.server";
import { sendTransactionalRecoveryEmail } from "../../../../_lib/audhdRecoveryEmail.server";
import { newsletterRateLimit } from "../../../../_lib/newsletterDb.server";

export const runtime = "nodejs";
const headers = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" };
const fail = (status: number) => new Response(null, { status, headers });

// Keep withdrawal independent of Stripe availability, login and access to the original browser.
export async function POST(request: Request) {
  try {
    if (process.env.VERCEL_ENV !== "production") return fail(503);
    if (request.headers.get("origin") !== applicationOrigin()) return fail(403);
    if (request.headers.get("content-type")?.split(";")[0] !== "application/json") return fail(400);
    const data = await readSmallJson(request, 1500).catch(() => null);
    if (!data || typeof data !== "object") return fail(400);
    const input = data as Record<string, unknown>;
    const email = validLoginEmail(typeof input.email === "string" ? input.email : null);
    const name = typeof input?.name === "string" ? input.name.trim() : "";
    const date = input?.date;
    if (!email || !name || name.length > 120 || /[\r\n]/.test(name) ||
        typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date)) ||
        new Date(date).toISOString().slice(0, 10) !== date || input.confirm !== true) return fail(400);
    const ip = request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0] ?? email;
    const digest = (s: string) => createHash("sha256").update("playbook-withdrawal/" + s).digest("hex");
    if (!await newsletterRateLimit(digest(ip), 15)) return fail(429);
    const received = new Date().toISOString();
    const receipt = ["Relationsvarning.se · Mottagningsbevis", "Ångermeddelande för ADHD PLAYBOOK",
      "Mottaget (UTC) " + received, "Namn " + name, "Mejladress " + email, "Köpdatum " + date,
      "Jag frånträder avtalet om ADHD PLAYBOOK.", "Mottagandet bekräftar inte att en återbetalning har beviljats.",
      "Kontakt support@relationsvarning.se"].join("\n");
    await sendTransactionalRecoveryEmail({ to: "support@relationsvarning.se", subject: "Ångermeddelande · ADHD PLAYBOOK",
      text: receipt, idempotencyKey: "book-withdrawal/" + digest(receipt) });
    return Response.json({ receipt }, { headers });
  } catch { return fail(503); }
}
