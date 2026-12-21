import { headers } from "next/headers";
import { notFound } from "next/navigation";
import IqCalibration from "../../../kontrollcenter/IqCalibration";
import { calibrationSessions, calibrationSummary } from "../../iq2/calibration.server";
export const dynamic="force-dynamic";
export default async function Page(){
 const host=(await headers()).get("host")??"";
 if(process.env.NODE_ENV==="production"||!/^127\.0\.0\.1:\d+$|^localhost:\d+$|^\[::1\]:\d+$/.test(host))notFound();
 return <main style={{padding:24,maxWidth:1400,margin:"auto"}}><h1>Lokal utvecklingsgranskning</h1><p>Sammanställning av lokala försök inklusive automatiska testkörningar. Hämta- och simuleringsknapparna kräver Kontrollcenters ordinarie administratörsbehörighet.</p><IqCalibration initialData={calibrationSummary(await calibrationSessions())}/></main>;
}
