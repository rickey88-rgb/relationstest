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
