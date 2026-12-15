import Flow from "../_ipip/Flow";
import Shell from "../_ipip/Shell";
import Sample,{Contents,ReportPreview} from "../_ipip/Sample";
import PersonaFlow from "./PersonaFlow";
import { canOpenLocalReport } from "../dev-report/access";

export default async function PersonaTestPage() {
  if(process.env.NODE_ENV==="development")return <Shell test><Flow sample={<Sample/>} contents={<Contents/>} preview={<ReportPreview/>}/></Shell>;
  return <PersonaFlow localReportAvailable={await canOpenLocalReport()} />;
}
