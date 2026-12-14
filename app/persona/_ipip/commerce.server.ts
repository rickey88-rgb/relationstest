import { createHash } from "node:crypto";
import { options, questionVersion, questions } from "./bank";
import { parse, reportVersion, scoringVersion } from "./score";
import { buildReport, type Report } from "./report";
import { offer } from "./settings";
import { guestProcessingConsentVersion } from "../../_lib/testAccounts/consent";

export const isIpip = (product:string,version:unknown) => product==="persona_test" && version===reportVersion;
export const ipipAmount = offer.sek*100;
export const ipipEnabled = () => process.env.TEST_ACCOUNTS_PERSONA_IPIP_ENABLED==="true" &&
  process.env.TEST_GUEST_RECOVERY_ENABLED==="true" && !!process.env.RESEND_API_KEY?.trim() &&
  !!process.env.AUDHD_RECOVERY_EMAIL_FROM?.trim();
export const ipipCapabilities = () => ({
  questionVersion,reportVersion,amount:ipipAmount,additionalReportVersions:[],checkoutReportVersions:[reportVersion],
});
function hash(report:Report){return createHash("sha256").update(JSON.stringify(report)).digest("hex");}

export function prepareIpip(input:unknown) {
  if(!ipipEnabled())throw Error("Checkout disabled");
  const parsed=parse(input);
  const digest=hash(buildReport(parsed.answers));
  return {questionVersion,reportVersion,envelope:{...parsed,scoringVersion,digest}};
}
export function openIpip(data:unknown,rowQuestionVersion:string){
  const stored=data as {answers:unknown;questionVersion:string;reportVersion:string;scoringVersion:string;
    digest:string;guestConsent?:{version:string;acceptedAt:string}};
  if(rowQuestionVersion!==questionVersion || stored.scoringVersion!==scoringVersion ||
    stored.guestConsent?.version!==guestProcessingConsentVersion || !Number.isFinite(Date.parse(stored.guestConsent.acceptedAt)))throw Error("Unsupported report");
  const submission=parse({answers:stored.answers,reportVersion:stored.reportVersion,questionVersion:stored.questionVersion});
  const result=buildReport(submission.answers);
  if(stored.digest!==hash(result))throw Error("Report mismatch");
  return result;
}
export function describeIpip(answers:number[],version:string){
  const parsed=parse({answers,questionVersion:version,reportVersion});
  return questions.map(({text},i)=>({question:text,answer:options[parsed.answers[i]-1],value:parsed.answers[i]}));
}

/** The reader on Mina sidor rechecks possession, erasure and Stripe on each open.
 * Keep names, identifiers, answers, scores and bearer URLs out of this receipt. */
export async function sendDelivery(destination:string,attemptId:string) {
  const key=process.env.RESEND_API_KEY?.trim(),from=process.env.AUDHD_RECOVERY_EMAIL_FROM?.trim();
  if(!key||!from)throw Error("Delivery unavailable");
  const response=await fetch("https://api.resend.com/emails",{
    method:"POST",headers:{Authorization:"Bearer "+key,"Content-Type":"application/json",
      "Idempotency-Key":"report-ready/"+createHash("sha256").update(attemptId).digest("hex")},
    body:JSON.stringify({from,to:[destination],subject:"Din rapport är klar",
      text:"Tack för ditt köp. Öppna https://www.relationsvarning.se/mina-sidor i samma webbläsare som vid köpet. Välj din rapport och sedan Hämta PDF för att behålla en kopia.\n\nGäståtkomst gäller i högst sju dagar från påbörjat köp. På en annan enhet kan du begära en engångslänk på Mina sidor med den här e-postadressen. Har du sparat rapporten på ditt konto kan du logga in där.\n\nBehöver du hjälp? Skriv till support@relationsvarning.se."}),
    signal:AbortSignal.timeout(8000),
  });
  if(!response.ok)throw Error("Delivery unavailable");
}
