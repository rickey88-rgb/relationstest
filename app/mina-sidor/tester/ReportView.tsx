import dynamic from "next/dynamic";
import type { Report as Iq2Result } from "../../iq-test/iq2/types";
const Iq2 = dynamic(() => import("../../iq-test/iq2/Report"));
import type { Report as IpipReport } from "../../persona/_ipip/report";
import { reportVersion as ipipVersion } from "../../persona/_ipip/score";
const PersonaIpip = dynamic(() => import("../../persona/_ipip/ReportView"));
import type { PersonaReport } from "../../persona/_domain/types";
import type { NpfPresentation } from "../../npf-profil/presentation";
const Npf = dynamic(() => import("../../npf-profil/NpfReport"));
const Persona = dynamic(() => import("../../persona/report/PersonaReportView"));
import type { PersonaV61Purchase } from "../../persona/report/PersonaV61PaidReport";
const PersonaV61 = dynamic(() => import("../../persona/report/PersonaV61PaidReport"));
import Iq from "../../iq-test/test/ReportView";
import type { Result as IqResult } from "../../iq-test/test/model";
import Partner from "../../narcissist-i-en-relation/test/ReportView";
import type { Result as partnerResult } from "../../narcissist-i-en-relation/test/model";
import TraumaBond from "../../traumabindningtest/test/ReportView";
import type { Result as traumaBondResult } from "../../traumabindningtest/test/model";
import PsychologicalAbuse from "../../psykisk-misshandel-relation/test/ReportView";
import type { Result as psychologicalAbuseResult } from "../../psykisk-misshandel-relation/test/model";
import Hsp from "../../hsp-test/test/ReportView";
import Angest from "../../angest-test/test/ReportView";
import Ptsd from "../../ptsd-test/test/ReportView";
import Adhd from "../../adhd-test/test/AdhdReport";
import Narcissism from "../../narcissism-sjalvtest/test/ReportView";
import Screening from "../../test/ReportView";
import Autism from "../../autism-test/test/ReportView";
import Attachment from "../../anknytningstest/test/ReportView";
import Codependency from "../../medberoendetest/test/ReportView";
import Gaslighting from "../../gaslightingtest/test/ReportView";
import type { Result as AttachmentResult } from "../../anknytningstest/test/model";
import type { Result as CodependencyResult } from "../../medberoendetest/test/model";
import type { Result as GaslightingResult } from "../../gaslightingtest/test/model";
import type { Result as AutismResult } from "../../autism-test/test/model";
import type { Result as NarcissismResult } from "../../narcissism-sjalvtest/test/model";
import type { ScreeningReport } from "../../test/report";
import type { Result as HspResult } from "../../hsp-test/test/model";
import type { Result as PtsdResult } from "../../ptsd-test/test/model";
import type { Result as AdhdResult } from "../../adhd-test/test/model";
import type { calculate } from "../../angest-test/test/model";
/** Input comes only from the verified server reader, never request JSON or localStorage. */
export default function ReportView({ product, result, presentation }: { product: string; result: unknown; presentation?: NpfPresentation }) {
  if (presentation && product === presentation.product + "_test") return <div className="lg:relative lg:left-1/2 lg:w-[min(1120px,calc(100vw-4rem))] lg:-translate-x-1/2"><Npf report={presentation} embedded /></div>;
  switch (product) {
    case "persona_test":
      if ((result as IpipReport).reportVersion === ipipVersion) return <PersonaIpip report={result as IpipReport} />;
      return ["persona-report-v61-release1","persona-report-v61-release2"].includes((result as { reportVersion: string }).reportVersion) ? <PersonaV61 report={result as PersonaV61Purchase} /> : <Persona report={result as PersonaReport} />;
    case "iq_test": return ["iq2-report-1","iq2-report-2"].includes((result as Iq2Result)?.version?.report) ? <Iq2 report={result as Iq2Result} /> : <Iq result={result as IqResult} />;
    case "narcissist_partner": return <Partner result={result as partnerResult} />;
    case "trauma_bond_test": return <TraumaBond result={result as traumaBondResult} />;
    case "psychological_abuse_test": return <PsychologicalAbuse result={result as psychologicalAbuseResult} />;
    case "attachment_test": return <Attachment result={result as AttachmentResult} />;
    case "codependency_test": return <Codependency result={result as CodependencyResult} />;
    case "gaslighting_test": return <Gaslighting result={result as GaslightingResult} />;
    case "autism_test": return <Autism result={result as AutismResult} />;
    case "narcissism_selftest": return <Narcissism result={result as NarcissismResult} />;
    case "screening_test": return <Screening result={result as ScreeningReport} />;
    case "hsp_test": return <Hsp result={result as HspResult} />;
    case "angest_test": return <Angest result={result as ReturnType<typeof calculate>} />;
    case "ptsd_test": return <Ptsd result={result as PtsdResult} />;
    case "adhd_test": return <Adhd result={result as AdhdResult} />;
    default: throw new Error("Unsupported report");
  }
}
