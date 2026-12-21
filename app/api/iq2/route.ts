import { NextRequest, NextResponse } from "next/server";
import { attemptSnapshotCookie, attemptTransaction, beginSession, localMode, withSession } from "../../iq-test/iq2/storage.server";
import { mutate, view } from "../../iq-test/iq2/engine.server";
import { readSmallJson } from "../../_analytics/readSmallBody.server";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const cookieName="rv-iq2-attempt";
const snapshotName="rv-iq2-snapshot";
const response=(body:unknown,status=200)=>NextResponse.json(body,{status,headers:{"Cache-Control":"private, no-store","X-Robots-Tag":"noindex, nofollow","Referrer-Policy":"no-referrer"}});
const cookieOptions=(request:NextRequest)=>({httpOnly:true,secure:request.nextUrl.protocol==="https:",sameSite:"strict" as const,path:"/",maxAge:7*86400});
function attemptResponse(request:NextRequest,token:string,value:ReturnType<typeof view>&{sequence?:number[]},snapshot:Parameters<typeof attemptSnapshotCookie>[1],fast=false,started=performance.now()){
 const result=response({...value,now:Date.now()}),cached=attemptSnapshotCookie(token,snapshot);
 if(cached)result.cookies.set(snapshotName,cached,cookieOptions(request));else if(request.cookies.has(snapshotName))result.cookies.delete(snapshotName);
 result.headers.set("Server-Timing",`iq-total;dur=${(performance.now()-started).toFixed(1)}, iq-fast;desc="${fast?"hit":"miss"}"`);
 return result;
}
function available(request:NextRequest){return localMode()&&["localhost","127.0.0.1","[::1]"].includes(request.nextUrl.hostname);}
function sameOrigin(request:NextRequest){const origin=request.headers.get("origin");if(origin===request.nextUrl.origin)return true;if(!localMode()||!origin)return false;try{const url=new URL(origin);return ["localhost","127.0.0.1","[::1]"].includes(url.hostname)&&url.host===request.headers.get("host");}catch{return false;}}
export async function GET(request:NextRequest){const started=performance.now();if(!available(request))return response({error:"Not found"},404);const token=request.cookies.get(cookieName)?.value;if(!token)return response({idle:true});try{const result=await attemptTransaction(token,undefined,s=>view(s,Date.now()));return attemptResponse(request,token,result.value,result.snapshot,result.fast,started);}catch{return response({error:"Testförsöket kan inte hämtas just nu. Försök igen."},503);}}
export async function POST(request:NextRequest){
 const started=performance.now(),receivedAt=Date.now();
 if(!available(request))return response({error:"Not found"},404);
 if(!sameOrigin(request)||request.headers.get("sec-fetch-site")==="cross-site")return response({error:"Forbidden"},403);
 try{
  if(Number(request.headers.get("content-length"))>4096)return response({error:"Too large"},413);
  const body=await readSmallJson(request,4096) as Record<string,unknown>|null;
  if(!body||typeof body!=="object"||Array.isArray(body))return response({error:"Invalid request"},400);
  const token=request.cookies.get(cookieName)?.value;
  if(body.action==="start"||body.action==="new"){
   // Start is idempotent while this browser holds an attempt, including finished attempts.
   if(token&&body.action==="start"){const result=await attemptTransaction(token,undefined,s=>view(s,Date.now()));return attemptResponse(request,token,result.value,result.snapshot,result.fast,started);}
   if(body.action==="new")await withSession(token??"",s=>{if(!view(s,Date.now()).finished)throw Error("Attempt still active");});
   const entry=await beginSession(body.calibrationConsent===true);const result=attemptResponse(request,entry.token,view(entry.session,Date.now()),entry.snapshot,false,started);result.cookies.set(cookieName,entry.token,cookieOptions(request));return result;
  }
  if(body.action==="reference"||body.action==="withdraw")return response(await withSession(token??"",s=>{if(body.attemptId!==s.id)throw Error("Attempt mismatch");if(body.action==="reference"){if(body.consent!==true||!["clinical","online"].includes(String(body.kind))||!Number.isInteger(body.value)||Number(body.value)<40||Number(body.value)>200||!Number.isInteger(body.year)||Number(body.year)<1950||Number(body.year)>new Date().getFullYear())throw Error("Invalid reference");s.calibrationConsent=true;s.externalReference={kind:body.kind as "clinical"|"online",value:Number(body.value),year:Number(body.year),consent:true};}else{s.calibrationConsent=false;delete s.externalReference;}return {saved:true};}));
  if(body.action!=="answer"&&body.action!=="memory")return response({error:"Invalid request"},400);
  const result=await attemptTransaction(token??"",request.cookies.get(snapshotName)?.value,s=>{if(body.attemptId!==s.id)throw Error("Attempt mismatch");const extra=mutate(s,body,receivedAt);return {...view(s,receivedAt),...extra};});
  return attemptResponse(request,token??"",result.value,result.snapshot,result.fast,started);
 }catch{return response({error:"Svaret kunde inte sparas. Försök igen. Testtiden fortsätter."},409);}
}
