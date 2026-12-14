import Flow from "../_ipip/Flow";
import Shell from "../_ipip/Shell";
import Sample,{Contents} from "../_ipip/Sample";
import PersonaFlow from "./PersonaFlow";
import { canOpenLocalReport } from "../dev-report/access";

export default async function PersonaTestPage() {
  if(process.env.NODE_ENV==="development")return <Shell test><Flow sample={<Sample/>} contents={<Contents/>}/></Shell>;
  return <PersonaFlow localReportAvailable={await canOpenLocalReport()} />;
}
