import "server-only";
import type { TransactionSql } from "postgres";
import { mkdir, writeFile, rename, rm, readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { db } from "../../_lib/testAccounts/store.server";
import { seal, unseal } from "../../_lib/testAccounts/crypto.server";
import type { Session } from "./session";
const directory=path.join(process.cwd(),".next","iq2-calibration");
const aad=(id:string)=>"iq2-calibration-1:"+id;
export async function archiveSession(s:Session,local:boolean,transaction?:TransactionSql){
 if(!local&&process.env.IQ2_CALIBRATION_ENABLED!=="true"&&!(s.calibrationConsent===false&&s.calibrationArchived))return;
 const sql=transaction??(!local?db():undefined);
 if(!s.calibrationConsent){if(!s.calibrationArchived)return;if(local)await rm(path.join(directory,s.id+".json"),{force:true});else await sql!`delete from public.iq2_calibration_samples where id=${s.id}`;s.calibrationArchived=false;return;}
 if(!s.finished)return;
 // No browser secret, checkout possession token, identity or purchase ID is archived.
 const snapshot:Session={id:s.id,versions:s.versions,startedAt:s.startedAt,deadline:s.deadline,index:s.index,shownAt:s.shownAt,answers:s.answers,memoryStartedAt:null,finished:true,result:s.result,calibrationConsent:true,externalReference:s.externalReference};
 if(local){await mkdir(directory,{recursive:true});const file=path.join(directory,s.id+".json");await writeFile(file+".tmp",JSON.stringify(snapshot));await rename(file+".tmp",file);}
 else await sql!`insert into public.iq2_calibration_samples(id,ciphertext,expires_at) values(${s.id},${seal(snapshot,aad(s.id))},${new Date(s.startedAt+180*86400000)}) on conflict(id) do update set ciphertext=excluded.ciphertext`;
 s.calibrationArchived=true;
}
export async function archivedSessions(local:boolean):Promise<Session[]>{
 if(local){let files:string[];try{files=await readdir(directory);}catch{return [];}return (await Promise.all(files.filter(x=>x.endsWith('.json')).slice(0,10000).map(async f=>JSON.parse(await readFile(path.join(directory,f),'utf8')) as Session))).filter(s=>s.startedAt>Date.now()-180*86400000);}
 if(process.env.IQ2_CALIBRATION_ENABLED!=="true")return [];
 const rows=await db()`select id,ciphertext from public.iq2_calibration_samples where expires_at>now() order by expires_at desc limit 10000`;
 return rows.map(r=>unseal(r.ciphertext,aad(r.id)) as Session);
}
