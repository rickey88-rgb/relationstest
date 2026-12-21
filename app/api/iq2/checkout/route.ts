import { randomBytes, randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { withSession } from "../../../iq-test/iq2/storage.server";
import { commerceEnabled } from "../../../iq-test/iq2/engine.server";
import { createIqCheckout, CheckoutExpired } from "../../../iq-test/iq2/commerce.server";
import { browserCookie, siteOrigin } from "../../../_lib/testAccounts/http.server";
import { readSmallJson } from "../../../_analytics/readSmallBody.server";
export const runtime="nodejs";
export async function POST(request:NextRequest){
 const reply=(value:unknown,status=200)=>NextResponse.json(value,{status,headers:{"Cache-Control":"private, no-store","X-Robots-Tag":"noindex"}});
 if(process.env.NODE_ENV==="production"||process.env.VERCEL_ENV) return reply({error:"Not found"},404);
 if(!commerceEnabled())return reply({error:"IQ-modellen är inte godkänd. Köp är stängda."},503);
 if(request.headers.get("origin")!==request.nextUrl.origin)return reply({error:"Forbidden"},403);
 try{if(Number(request.headers.get("content-length"))>100)return reply({error:"Invalid request"},400);const body=await readSmallJson(request,100) as {consent?:unknown}|null;if(body?.consent!==true)return reply({error:"Consent required"},400);
  const origin=siteOrigin(request),session=await withSession(request.cookies.get("rv-iq2-attempt")?.value??"",s=>{if(!s.finished)throw Error("Unfinished");s.checkout??=randomUUID();s.checkoutCreatedAt??=Date.now();const prior=request.cookies.get(browserCookie)?.value;s.checkoutSecret??=prior&&/^[A-Za-z0-9_-]{43}$/.test(prior)?prior:randomBytes(32).toString("base64url");return structuredClone(s);});
  let purchase=session,url:string;
  try{url=await createIqCheckout(purchase,origin);}catch(error){
   if(!(error instanceof CheckoutExpired))throw error;
   // Replace only a checkout that Stripe has confirmed expired. Racing retries reuse one reservation.
   purchase=await withSession(request.cookies.get("rv-iq2-attempt")?.value??"",s=>{if(s.checkout===session.checkout){s.checkout=randomUUID();s.checkoutCreatedAt=Date.now();}return structuredClone(s);});
   url=await createIqCheckout(purchase,origin);
  }
  const result=reply({url,id:purchase.checkout,secret:purchase.checkoutSecret});result.cookies.set(browserCookie,purchase.checkoutSecret!,{httpOnly:true,secure:true,sameSite:"lax",path:"/",maxAge:7*86400});return result;
 }catch{return reply({error:"Betalningen kunde inte startas. Din analys finns kvar."},503);}
}
