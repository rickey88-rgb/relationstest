import type {Metadata} from "next";
import {notFound} from "next/navigation";
import Report from "../iq2/Report";
import {exampleReport} from "../iq2/scoring.server";
import {iq2PublicEnabled} from "../iq2/availability.server";
export const metadata:Metadata={title:"Exempel på IQ 2.0-rapport",robots:{index:false,follow:true},alternates:{canonical:"https://www.relationsvarning.se/iq-test"}};
export default async function Page({searchParams}:{searchParams:Promise<{profil?:string}>}){
  if(!iq2PublicEnabled())notFound();const p=Number((await searchParams).profil??0);return <Report report={exampleReport(Number.isInteger(p)&&p>=0&&p<3?p:0)}/>;
}
