import { controlcenterAccess } from "../../../kontrollcenter/access.server";
import { calibrationSessions, calibrationSummary } from "../../../iq-test/iq2/calibration.server";
import { readSmallJson } from "../../../_analytics/readSmallBody.server";
import type { Parameter } from "../../../iq-test/iq2/theory.server";
import { directEndpoint } from "../../../_lib/testAccounts/directPublic";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const headers={"Cache-Control":"private, no-store","X-Robots-Tag":"noindex, nofollow"};
async function handle(request:Request){
 try{
  const access=await controlcenterAccess(request);if(access!=="allowed")return Response.json({error:"Kontrollcenterbehörighet krävs."},{status:access==="login"?401:access==="denied"?403:503,headers});
  let candidate:Parameter[]|undefined;
  if(request.method==="POST"){
   if(request.headers.get("origin")!==new URL(request.url).origin)return Response.json({error:"Forbidden"},{status:403,headers});
   const body=await readSmallJson(request,20000) as {items?:Parameter[]}|null;if(!body||!Array.isArray(body.items))throw Error("Invalid request");candidate=body.items;
  }
  const query=new URL(request.url).searchParams;
  const filter={questions:query.get("questions")??undefined,model:query.get("model")??undefined,design:query.get("design")??undefined};
  if(process.env.NODE_ENV!=="production")return Response.json(calibrationSummary(await calibrationSessions(),candidate,filter),{headers});
  const key=process.env.IQ2_CONTROL_CENTER_KEY??"";if(!/^[A-Za-z0-9_-]{43}$/.test(key))return Response.json({error:"Kalibreringen är inte tillgänglig."},{status:503,headers});
  const endpoint=new URL(directEndpoint());endpoint.pathname+="/iq2-calibration";
  const res=await fetch(endpoint,{method:"POST",headers:{Authorization:"Bearer "+key,"Content-Type":"application/json","x-region":"eu-central-1"},body:JSON.stringify({...filter,items:candidate}),cache:"no-store",signal:AbortSignal.timeout(30000)});
  if(!res.ok)return Response.json({error:"Kalibreringen är inte tillgänglig."},{status:503,headers});
  return Response.json(await res.json(),{headers});
 }catch{return Response.json({error:"Kalibreringsunderlaget kunde inte läsas eller parametrarna är ogiltiga."},{status:400,headers});}
}
export const GET=handle;
export const POST=handle;
