import {directCustomerEnabled,directEndpoint} from "../../_lib/testAccounts/directPublic";

const tokenKey="rv-iq2-attempt-v1",snapshotKey="rv-iq2-snapshot-v1";
export const useDirectIq=(preview=false)=>!preview&&directCustomerEnabled();
export function hasIq2Attempt(){try{return !!localStorage.getItem(tokenKey);}catch{return false;}}
export function forgetIq2Attempt(attemptId:string){
  try{
    if(localStorage.getItem(tokenKey)?.split(".")[0]!==attemptId)return;
    localStorage.removeItem(tokenKey);
    localStorage.removeItem(snapshotKey);
  }catch{}
}

export async function iq2Transport(body:Record<string,unknown>|undefined,preview=false,signal?:AbortSignal){
  if(!useDirectIq(preview)){
    const checkout=body?.action==="checkout";
    const response=await fetch(checkout?"/api/iq2/checkout":"/api/iq2",{method:body?"POST":"GET",headers:body?{"Content-Type":"application/json"}:undefined,body:body?JSON.stringify(checkout?{consent:true}:body):undefined,cache:"no-store",signal});
    return {response,value:await response.json()};
  }
  const attemptToken=localStorage.getItem(tokenKey)??"",snapshot=localStorage.getItem(snapshotKey)??undefined;
  const operation=body?.action??"read";
  // The actual test and purchase data travel directly to the existing EU Edge
  // function. No Vercel route, query parameter or client statistics carries it.
  const response=await fetch(directEndpoint(),{method:"POST",headers:{"Content-Type":"application/json","x-region":"eu-central-1"},body:JSON.stringify({...body,action:"iq2",operation,attemptToken,snapshot}),credentials:"omit",cache:"no-store",referrerPolicy:"no-referrer",signal});
  const value=await response.json();
  // An answer already in flight must not restore a deliberately abandoned attempt.
  if(response.ok&&(!attemptToken||localStorage.getItem(tokenKey)===attemptToken)){
    if(typeof value.attemptToken==="string"&&/^[0-9a-f-]{36}\.[A-Za-z0-9_-]{43}$/.test(value.attemptToken)){
      localStorage.setItem(tokenKey,value.attemptToken);
      if(typeof value.snapshot==="string"&&value.snapshot.length<=3500){try{localStorage.setItem(snapshotKey,value.snapshot);}catch{}}
      else localStorage.removeItem(snapshotKey);
    }else if(value.idle&&value.expired){localStorage.removeItem(tokenKey);localStorage.removeItem(snapshotKey);}
  }
  delete value.attemptToken;delete value.snapshot;
  return {response,value};
}
