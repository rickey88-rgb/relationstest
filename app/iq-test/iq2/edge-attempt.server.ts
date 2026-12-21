import "server-only";
import { randomBytes, randomUUID } from "node:crypto";
import { attemptSnapshotCookie, attemptTransaction, beginSession, withSession } from "./storage.server";
import { commerceEnabled, mutate, view } from "./engine.server";
import { createIqCheckout, CheckoutExpired } from "./commerce.server";
import { health } from "../../_lib/testAccounts/operations.server";
import { flags } from "../../_lib/testAccounts/adapter";

type Reply=(value:unknown,status?:number)=>Response;
const tokenPattern=/^[0-9a-f-]{36}\.[A-Za-z0-9_-]{43}$/;
export async function iq2EdgeAttempt(body:Record<string,unknown>, origin:string, reply:Reply){
  if(!commerceEnabled()||process.env.IQ2_STORAGE_ENABLED!=="true")return reply({error:"Testet är inte tillgängligt."},503);
  const action=body.operation,token=typeof body.attemptToken==="string"&&tokenPattern.test(body.attemptToken)?body.attemptToken:"",snapshot=typeof body.snapshot==="string"&&body.snapshot.length<=3500?body.snapshot:undefined;
  const receivedAt=Date.now();
  const send=(value:ReturnType<typeof view>&{sequence?:number[]},attemptToken:string,cached?:Parameters<typeof attemptSnapshotCookie>[1])=>reply({...value,now:Date.now(),attemptToken,snapshot:attemptSnapshotCookie(attemptToken,cached)??null});
  try{
    if(action==="read"&&!token)return reply({idle:true});
    if(action==="start"||action==="new"){
      if(token){
        const previous=await attemptTransaction(token,undefined,s=>view(s,Date.now()));
        if(action==="start")return send(previous.value,token,previous.snapshot);
        if(!previous.value.finished)return reply({error:"Ett försök pågår redan."},409);
      }
      const entry=await beginSession(body.calibrationConsent===true);
      return send(view(entry.session,Date.now()),entry.token,entry.snapshot);
    }
    if(!token)return reply({error:"Testförsöket saknas."},409);
    if(action==="read"){
      const previous=await attemptTransaction(token,undefined,s=>view(s,Date.now()));
      return send(previous.value,token,previous.snapshot);
    }
    if(action==="checkout"){
      const enabled=flags("iq_test");
      if(body.consent!==true||!enabled.checkout||!enabled.read||!enabled.save||!await health())return reply({error:"Betalningen är inte tillgänglig."},503);
      let purchase=await withSession(token,s=>{if(!s.finished||!s.result||s.result.limited)throw Error("Unfinished");s.checkout??=randomUUID();s.checkoutCreatedAt??=Date.now();s.checkoutSecret??=randomBytes(32).toString("base64url");return structuredClone(s);});
      let url:string;
      try{url=await createIqCheckout(purchase,origin);}
      catch(error){if(!(error instanceof CheckoutExpired))throw error;const prior=purchase.checkout;purchase=await withSession(token,s=>{if(s.checkout===prior){s.checkout=randomUUID();s.checkoutSecret=randomBytes(32).toString("base64url");s.checkoutCreatedAt=Date.now();}return structuredClone(s);});url=await createIqCheckout(purchase,origin);}
      return reply({url,id:purchase.checkout,secret:purchase.checkoutSecret});
    }
    if(action==="reference"||action==="withdraw")return reply(await withSession(token,s=>{
      if(body.attemptId!==s.id||!s.finished)throw Error("Invalid attempt");
      if(action==="reference"){
        if(body.consent!==true||!["clinical","online"].includes(String(body.kind))||!Number.isInteger(body.value)||Number(body.value)<40||Number(body.value)>200||!Number.isInteger(body.year)||Number(body.year)<1950||Number(body.year)>new Date().getFullYear())throw Error("Invalid reference");
        s.calibrationConsent=true;s.externalReference={kind:body.kind as "clinical"|"online",value:Number(body.value),year:Number(body.year),consent:true};
      }else{s.calibrationConsent=false;delete s.externalReference;}
      return {saved:true};
    }));
    if(action!=="answer"&&action!=="memory")return reply({error:"Ogiltig begäran."},400);
    const result=await attemptTransaction(token,snapshot,s=>{
      if(body.attemptId!==s.id)throw Error("Attempt mismatch");
      const extra=mutate(s,{...body,action},receivedAt);
      return {...view(s,receivedAt),...extra};
    });
    return send(result.value,token,result.snapshot);
  }catch(error){
    if(action==="read"&&error instanceof Error&&error.message==="Session unavailable")return reply({idle:true,expired:true});
    return reply({error:"Testet kunde inte sparas eller hämtas. Försök igen."},409);
  }
}
