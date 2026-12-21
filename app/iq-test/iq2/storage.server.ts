import "server-only";
import { randomBytes, randomUUID } from "node:crypto";
import { readFile, mkdir, writeFile, rename } from "node:fs/promises";
import path from "node:path";
import { db } from "../../_lib/testAccounts/store.server";
import { seal, unseal, secretHash } from "../../_lib/testAccounts/crypto.server";
import { createSession, type Session } from "./session";
import { archiveSession } from "./archive.server";
import { VERSION } from "./types";
import { knownDesign } from "./order";
import { decodeSnapshot, encodeSnapshot, type Snapshot } from "./snapshot.server";
// Development storage is loopback-only at the HTTP boundary and cannot run in production.
export const localMode=()=>process.env.NODE_ENV!=="production"&&process.env.VERCEL_ENV===undefined&&process.env.IQ2_EDGE_RUNTIME!=="true"&&process.env.SB_REGION===undefined;
const directory=path.join(process.cwd(),".next","iq2-local");
const locks=new Map<string,Promise<unknown>>();
async function localTransaction<T>(id:string,fn:()=>Promise<T>):Promise<T>{const previous=locks.get(id)??Promise.resolve();const current=previous.catch(()=>{}).then(fn);locks.set(id,current);try{return await current;}finally{if(locks.get(id)===current)locks.delete(id);}}
function aad(id:string){return "iq2-session-1:"+id;}
function versioned(session:Session){if(session.versions.questions!==VERSION.questions||session.versions.exposure!==VERSION.exposure||!knownDesign(session.versions))throw Error("Session version unavailable");return session;}
type AttemptSnapshot=Snapshot<Session,string>;
const revisionOf=(ciphertext:string)=>ciphertext.split(".")[1];
const snapshotContext=(token:string)=>"iq2-snapshot-1:"+secretHash(token);
export function attemptSnapshotCookie(token:string,snapshot:AttemptSnapshot|undefined){
 if(!snapshot||snapshot.session.finished)return;
 return encodeSnapshot(snapshot,packed=>seal(packed,snapshotContext(token)));
}
export async function beginSession(calibrationConsent=false){
 const id=randomUUID(),secret=randomBytes(32).toString("base64url"),session=createSession(id,Date.now()),digest=secretHash(secret);
 if(calibrationConsent)session.calibrationConsent=true;
 let snapshot:AttemptSnapshot|undefined;
 if(localMode()){await mkdir(directory,{recursive:true});await writeFile(path.join(directory,id+".json"),JSON.stringify({digest,session}),{mode:0o600});}
 else {if(process.env.IQ2_STORAGE_ENABLED!=="true")throw Error("Storage unavailable");const sql=db(),ciphertext=seal(session,aad(id));await sql.begin(async tx=>{await tx`select pg_advisory_xact_lock(20261217)`;const rows=await tx`select count(*)::int as count from public.iq2_sessions where created_at>now()-interval '1 hour'`;if(rows[0].count>=500)throw Error("Temporarily limited");await tx`insert into public.iq2_sessions(id,browser_hash,ciphertext,expires_at) values (${id},${digest},${ciphertext},now()+interval '7 days')`;});snapshot={session,revision:revisionOf(ciphertext)};}
 return {token:id+"."+secret,session,snapshot};
}
export async function withSession<T>(token:string,fn:(session:Session)=>T|Promise<T>):Promise<T>{
 const [id,secret,extra]=token.split(".");if(extra||!/^[a-f0-9-]{36}$/.test(id)||!/^[A-Za-z0-9_-]{43}$/.test(secret??""))throw Error("Session unavailable");
 if(localMode())return localTransaction(id,async()=>{const file=path.join(directory,id+".json"),entry=JSON.parse(await readFile(file,"utf8"));if(entry.digest!==secretHash(secret)||Date.now()-entry.session.startedAt>7*86400000)throw Error("Session unavailable");const result=await fn(versioned(entry.session));await archiveSession(entry.session,true);await writeFile(file+".tmp",JSON.stringify(entry),{mode:0o600});await rename(file+".tmp",file);return result;});
 return await db().begin(async tx=>{const rows=await tx`select ciphertext from public.iq2_sessions where id=${id} and browser_hash=${secretHash(secret)} and expires_at>now() for update`;if(!rows[0])throw Error("Session unavailable");const session=versioned(unseal(rows[0].ciphertext,aad(id)) as Session);const result=await fn(session);await archiveSession(session,false,tx);await tx`update public.iq2_sessions set ciphertext=${seal(session,aad(id))} where id=${id}`;return result;}) as T;
}

// For attempt progression only. Every fast write is an atomic compare-and-swap
// against the encrypted row's unique IV. Checkout, exports and calibration
// retain their existing transaction paths. No DB migration is required.
export async function attemptTransaction<T>(token:string,cookie:string|undefined,fn:(session:Session)=>T|Promise<T>):Promise<{value:T;snapshot?:AttemptSnapshot;fast:boolean}>{
 const [id,secret,extra]=token.split(".");
 if(extra||!/^[a-f0-9-]{36}$/.test(id)||!/^[A-Za-z0-9_-]{43}$/.test(secret??""))throw Error("Session unavailable");
 if(localMode())return {value:await withSession(token,fn),fast:false};
 if(process.env.IQ2_STORAGE_ENABLED!=="true")throw Error("Storage unavailable");
 const sql=db(),digest=secretHash(secret);
 const cached=decodeSnapshot<Session,string>(cookie,encrypted=>unseal(encrypted,snapshotContext(token)));
 if(cached?.session?.id===id&&!cached.session.finished&&!cached.session.calibrationArchived&&Date.now()-cached.session.startedAt<7*86400000&&/^[A-Za-z0-9_-]{16}$/.test(cached.revision)&&knownDesign(cached.session.versions)){
  const before=JSON.stringify(cached.session);
  let value:T|undefined,changed=false;
  try {value=await fn(versioned(cached.session));changed=JSON.stringify(cached.session)!==before;}catch{/* A stale snapshot must be checked against the row. */}
  if(changed&&!cached.session.finished){
   const ciphertext=seal(cached.session,aad(id));
   const rows=await sql`update public.iq2_sessions set ciphertext=${ciphertext} where id=${id} and browser_hash=${digest} and expires_at>now() and split_part(ciphertext,'.',2)=${cached.revision} returning id`;
   if(rows.length===1)return {value:value as T,snapshot:{session:cached.session,revision:revisionOf(ciphertext)},fast:true};
  }
 }
 // Stale/missing snapshots, retries and finalization use the locked real row.
 return await sql.begin(async tx=>{
  const rows=await tx`select ciphertext from public.iq2_sessions where id=${id} and browser_hash=${digest} and expires_at>now() for update`;
  if(!rows[0])throw Error("Session unavailable");
  const session=versioned(unseal(rows[0].ciphertext,aad(id)) as Session),before=JSON.stringify(session);
  const value=await fn(session);await archiveSession(session,false,tx);
  let ciphertext=rows[0].ciphertext;
  if(JSON.stringify(session)!==before){ciphertext=seal(session,aad(id));await tx`update public.iq2_sessions set ciphertext=${ciphertext} where id=${id}`;}
  return {value,snapshot:{session,revision:revisionOf(ciphertext)},fast:false};
 }) as {value:T;snapshot:AttemptSnapshot;fast:boolean};
}
