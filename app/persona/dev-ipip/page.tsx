import { notFound } from "next/navigation";
import { example, samples } from "../_ipip/example";
import ReportView from "../_ipip/ReportView";
import s from "../_ipip/persona.module.css";
export const metadata={title:"Persona · Fiktiv exempelrapport",robots:{index:false,follow:false}};
export default async function Examples({searchParams}:{searchParams:Promise<{profil?:string}>}){
  if(process.env.NODE_ENV!=="development")notFound();
  const kind=(await searchParams).profil;
  return <main className={s.examples}>
    <nav><a href="/persona">← Persona</a><strong>Fiktiva svar</strong>
    {Object.entries(samples).map(([id,name])=><a key={id} href={"?profil="+id}
      aria-current={(kind??"variation")===id?"page":undefined}>{name}</a>)}</nav>
    <ReportView report={example(kind)}/>
  </main>;
}
