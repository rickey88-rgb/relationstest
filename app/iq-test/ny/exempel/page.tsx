import Report from "../../iq2/Report";
import { exampleReport } from "../../iq2/scoring.server";
export default async function Page({searchParams}:{searchParams:Promise<{profil?:string}>}){const p=Number((await searchParams).profil??0);return <Report report={exampleReport(Number.isInteger(p)&&p>=0&&p<3?p:0)}/>;}
