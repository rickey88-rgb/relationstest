import Flow from "../_ipip/Flow";
import Shell from "../_ipip/Shell";
import Sample,{Contents,ReportPreview} from "../_ipip/Sample";

export default function PersonaTestPage() {
  return <Shell test><Flow sample={<Sample/>} contents={<Contents/>} preview={<ReportPreview/>}/></Shell>;
}
