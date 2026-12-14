import { questions, type Facet } from "./bank";
import { buildReport } from "./report";
export function example(kind="variation"){
  const poles:Partial<Record<Facet,number>>={E1:16,E2:8,E3:17,E4:15,E5:11,E6:17,O1:17,O2:14,O3:15,O4:19,O5:16,O6:12,A1:8,A2:14,A3:17,A4:15,A5:9,A6:15,C1:16,C2:18,C3:16,C4:14,C5:13,C6:16,N1:15,N2:7,N3:9,N4:11,N5:10,N6:8};
  const report=buildReport(questions.map((q,i)=>{
    const target=kind==="neutral"?12:kind==="kontrast"?24-(poles[q.facet]??12):poles[q.facet]??12;
    const value=Math.floor(target/4)+(Math.floor(i/30)<target%4?1:0);
    return q.reverse?6-value:value;
  }));
  return {...report, sample:true};
}
