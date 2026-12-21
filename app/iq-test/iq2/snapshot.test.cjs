/* eslint-disable @typescript-eslint/no-require-imports -- isolated storage regression, no external database or Blob calls. */
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {PGlite}=require('@electric-sql/pglite');
const loader=require('./load.cjs'),real=loader(),get=name=>real(path.join(__dirname,name));
const {mutate,view}=get('engine.server.ts'),{bank}=get('bank.server.ts'),{orderedIds}=get('order.ts');
const {createSession}=get('session.ts');
const env={...process.env};
Object.assign(process.env,{NODE_ENV:'production',IQ2_STORAGE_ENABLED:'true',IQ2_CALIBRATION_ENABLED:'true',TEST_ACCOUNTS_ENCRYPTION_KEY:Buffer.alloc(32,11).toString('base64url'),BLOB_READ_WRITE_TOKEN:'synthetic-storage-token'});

const operation=(index,value,action='answer',now=Date.now())=>session=>{
  const extra=mutate(session,{index,questionId:orderedIds[index],action,value},now);
  return {...view(session,now),...extra};
};

async function exercise({begin,transaction,encode,read,counts}){
  const entry=await begin();let cookie=encode(entry.token,entry.snapshot),result;
  assert(cookie&&cookie.length<3500);
  const original=cookie;
  const contenders=await Promise.all([transaction(entry.token,cookie,operation(0,0)),transaction(entry.token,cookie,operation(0,1))]);
  assert.equal(contenders.filter(item=>item.fast).length,1);assert(contenders.every(item=>item.value.index===1));result=contenders.find(item=>item.fast);const winningAnswer=result.snapshot.session.answers[0].value;assert(contenders.every(item=>item.snapshot.session.answers[0].value===winningAnswer));cookie=encode(entry.token,result.snapshot);
  result=await transaction(entry.token,original,operation(0,1-winningAnswer));assert(!result.fast);assert.equal(result.value.index,1);assert.equal(result.snapshot.session.answers[0].value,winningAnswer);
  const tampered=(cookie[0]==='a'?'b':'a')+cookie.slice(1);
  result=await transaction(entry.token,tampered,operation(1,1));assert(!result.fast);assert.equal(result.value.index,2);cookie=encode(entry.token,result.snapshot);
  result=await transaction(entry.token,cookie,operation(4,0));assert(!result.fast);assert.equal(result.value.index,2);
  const foreign=await begin();await assert.rejects(transaction(foreign.token.replace(/\.[^.]+$/,'.'+'z'.repeat(43)),cookie,operation(0,0)));
  assert.equal((await read(entry.token)).index,2);
  // Repeat the exact lost-ack scenario on the seven-digit question, with
  // normal exposure and fixed timing. Use the same cookie as before the write.
  let now=Date.now()+100;
  for(let i=2;i<48;i++){
    const q=bank.find(item=>item.id===orderedIds[i]);
    if(q.memory){result=await transaction(entry.token,cookie,operation(i,undefined,'memory',now));assert.deepEqual(result.value.sequence,q.sequence);cookie=encode(entry.token,result.snapshot);await assert.rejects(transaction(entry.token,cookie,operation(i,undefined,'memory',now)));now+=q.memory.mode==='positions'?q.memory.on:q.memory.count*(q.memory.on+q.memory.gap)-q.memory.gap;}
    const before=cookie;result=await transaction(entry.token,cookie,operation(i,q.correct,'answer',++now));assert.equal(result.value.index,i+1);cookie=encode(entry.token,result.snapshot);
    if(i===29){const replay=await transaction(entry.token,before,operation(i,q.correct,'answer',now+1));assert.equal(replay.value.index,30);assert.equal(replay.snapshot.session.answers.find(a=>a.itemId===q.id).interrupted,undefined);}
  }
  assert(result.value.finished);assert.equal(result.value.teaser.answered,48);assert(result.value.teaser.eligible);assert.equal(cookie,undefined);
  const stored=await read(entry.token);assert.equal(stored.index,48);assert.equal(stored.result.version.presentation,'iq2-presentation-3');assert(stored.answers.every(a=>a.itemId));
  assert.equal(stored.answers.filter(a=>a.interrupted).length,0);assert(counts.fast>30);
}
function connection(db,counts){const tag=async(parts,...values)=>{const sql=parts.reduce((s,p,i)=>s+(i?'$'+i:'')+p,'');if(sql.includes('split_part(ciphertext'))counts.cas++;return(await db.query(sql,values)).rows;};tag.begin=fn=>db.transaction(tx=>fn(connection(tx,counts)));return tag;}

async function main(){
  let db;
  try{
    db=new PGlite();await db.exec('create role anon;create role authenticated;create table public.test_account_attempts(id uuid primary key);');
    for(const name of ['20261217_iq2_sessions.sql','20261219_iq2_calibration.sql'])await db.exec(fs.readFileSync(path.resolve(__dirname,'../../../migrations',name),'utf8'));
    const counts={cas:0,fast:0},sql=connection(db,counts);
    const prod=loader({'../../_lib/testAccounts/store.server':{db:()=>sql}})(path.join(__dirname,'storage.server.ts'));
    await exercise({begin:()=>prod.beginSession(true),transaction:async(...args)=>{const result=await prod.attemptTransaction(...args);counts.fast+=Number(result.fast);return result;},encode:prod.attemptSnapshotCookie,read:token=>prod.withSession(token,s=>structuredClone(s)),counts});
    assert(counts.cas>30);assert.equal((await db.query('select count(*)::int as n from public.iq2_calibration_samples')).rows[0].n,1);
    console.log('PASS: real isolated Postgres CAS, tampering, stale/foreign cookie, 48 answers, question 30 replay, final archival and versions.');

    const objects=new Map(),qaCounts={fast:0,list:0,read:0,write:0};class BlobError extends Error{}
    const blob={BlobError,list:async({prefix})=>{qaCounts.list++;return{hasMore:false,blobs:[...objects.keys()].filter(key=>key.startsWith(prefix)).map(pathname=>({pathname}))};},get:async(name)=>{qaCounts.read++;return objects.has(name)?{statusCode:200,stream:new Response(objects.get(name)).body}:null;},put:async(name,value)=>{qaCounts.write++;if(objects.has(name))throw new BlobError();objects.set(name,Buffer.from(value));}};
    const qa=loader({'@vercel/blob':blob,'./runtime':{qaEnabled:()=>true},'../iq-test/iq2/session':{createSession},'../iq-test/iq2/order':get('order.ts'),'../iq-test/iq2/snapshot.server':get('snapshot.server.ts')})(path.resolve(__dirname,'../../../scripts/iq2-qa-template/storage.ts.txt'));
    await exercise({begin:async()=>{const e=await qa.beginSession();return{...e,snapshot:{session:e.session,revision:e.revision}};},transaction:async(...args)=>{const result=await qa.attemptTransaction(...args);qaCounts.fast+=Number(result.timing.fast);if(result.timing.fast){assert.equal(result.timing.list,0);assert.equal(result.timing.read,0);}return{...result,fast:result.timing.fast};},encode:qa.snapshotCookie,read:token=>qa.withSession(token,s=>structuredClone(s)),counts:qaCounts});
    console.log('PASS: QA conditional immutable revisions, one write fast path, fallback, tampering, stale/foreign cookie, exact memory replay and final report.');
  }finally{if(db)await db.close();for(const name of Object.keys(process.env))if(!(name in env))delete process.env[name];Object.assign(process.env,env);}
}
main().catch(error=>{console.error(error.message);process.exitCode=1;});
