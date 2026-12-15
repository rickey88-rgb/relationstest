import { createHash } from "node:crypto";
import { reportLink, type ReportTarget } from "./reportLink";

/** Send only after verifying the Stripe payment and its destination. */
export async function sendReportDelivery(destination: string, target: ReportTarget) {
  const key = process.env.RESEND_API_KEY?.trim();
  const from = process.env.AUDHD_RECOVERY_EMAIL_FROM?.trim();
  if (!key || !from) throw new Error("Delivery unavailable");
  const link = reportLink(target);
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + key,
      "Content-Type": "application/json",
      "Idempotency-Key": "report-ready-v2/" + createHash("sha256").update(target.id).digest("hex"),
    },
    body: JSON.stringify({
      from, to: [destination], subject: "Din rapport är klar",
      text: "Tack för ditt köp. Öppna rapporten här.\n\n" + link
        + "\n\nAnvänd samma webbläsare som vid köpet för gäståtkomst. Om du har sparat rapporten på ditt konto kan du logga in och sedan öppna länken igen. Välj Hämta PDF om du vill behålla en kopia."
        + "\n\nGäståtkomst gäller i högst sju dagar från påbörjat köp. På en annan enhet kan du begära en engångslänk på sidan med mejladressen från köpet."
        + "\n\nBehöver du hjälp? Skriv till support@relationsvarning.se.",
    }),
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error("Delivery unavailable");
}
