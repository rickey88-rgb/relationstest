/* eslint-disable @typescript-eslint/no-require-imports -- isolated Edge attempt integration, synthetic inputs only. */
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {PGlite}=require('@electric-sql/pglite');
const loader=require('./load.cjs');
Object.assign(process.env,{NODE_ENV:'production',IQ2_STORAGE_ENABLED:'true',IQ2_CALIBRATION_ENABLED:'true',IQ2_LAUNCH_APPROVED:'true',IQ2_EDGE_RUNTIME:'true',TEST_ACCOUNTS_ENCRYPTION_KEY:Buffer.alloc(32,14).toString('base64url')});
function connection(db){const tag=async(parts,...values)=>(await db.query(parts.reduce((s,p,i)=>s+(i?'$'+i:'')+p,''),values)).rows;tag.begin=fn=>db.transaction(tx=>fn(connection(tx)));return tag;}
(async()=>{const database=new PGlite();let now=Date.now();const previousNow=Date.now;Date.now=()=>now;
 try{
  await database.exec('create role anon;create role authenticated;create table public.test_account_attempts(id uuid primary key);');
  for(const name of ['20261217_iq2_sessions.sql','20261219_iq2_calibration.sql'])await database.exec(fs.readFileSync(path.resolve(__dirname,'../../../migrations',name),'utf8'));
  const sql=connection(database),get=loader({'../../_lib/testAccounts/store.server':{db:()=>sql},'../../_lib/testAccounts/operations.server':{health:async()=>true},'../../_lib/testAccounts/adapter':{flags:()=>({checkout:true,read:true,save:true})},'./commerce.server':{createIqCheckout:async()=>{throw Error('No external payments in this test');},CheckoutExpired:class extends Error{}}});
  const handle=get(path.join(__dirname,'edge-attempt.server.ts')).iq2EdgeAttempt,bank=get(path.join(__dirname,'bank.server.ts')).bank;
  const call=async(body)=>{const response=await handle(body,'https://www.relationsvarning.se',(value,status=200)=>Response.json(value,{status}));return {status:response.status,value:await response.json()};};
  assert.deepEqual((await call({operation:'read'})).value,{idle:true});
  assert.equal((await call({operation:'checkout',consent:true})).status,409);
  let state=(await call({operation:'start',calibrationConsent:false})).value;
  const token=state.attemptToken;assert(token);assert.equal(state.index,0);assert.equal((await call({operation:'checkout',attemptToken:token,consent:true})).status,409);
  assert.equal((await call({operation:'new',attemptToken:token})).status,409);
  assert.equal((await call({operation:'unlock',attemptToken:token})).status,400);
  for(let i=0;i<48;i++){
   const q=bank.find(item=>item.id===state.question.id);assert(q);assert(!('correct' in state.question));assert(!('sequence' in state.question));
   const base={attemptId:state.attemptId,attemptToken:token,index:i,questionId:q.id};
   if(q.memory){const memory=await call({...base,operation:'memory',snapshot:state.snapshot});assert.equal(memory.status,200);assert.deepEqual(memory.value.sequence,q.sequence);state=memory.value;now+=20000;}
   now+=1000;
   const input={...base,operation:'answer',snapshot:state.snapshot,value:q.correct};const result=await call(input);assert.equal(result.status,200);state=result.value;assert.equal(state.index,i+1);
   if(i===29){const replay=await call(input);assert.equal(replay.status,200);assert.equal(replay.value.index,30);}
  }
  assert.equal(state.teaser.answered,48);assert.equal(state.teaser.eligible,true);assert(!('iq' in state.teaser));assert(!('report' in state));assert.equal(state.snapshot,null);
  const reread=await call({operation:'read',attemptToken:token});assert.equal(reread.value.finished,true);assert.equal((await sql`select count(*)::int as n from public.iq2_calibration_samples`)[0].n,0);
  const next=await call({operation:'new',attemptToken:token});assert.equal(next.status,200);assert.notEqual(next.value.attemptId,state.attemptId);
  console.log('PASS: actual IQ2 Edge attempt interface, all 48 ordered answers and memory exposures, duplicate reply, token boundary, no free premium, no nonconsenting calibration, new attempt. Isolated PostgreSQL.');
 }finally{Date.now=previousNow;await database.close();}
})().catch(error=>{console.error(error instanceof assert.AssertionError?error.message:'IQ2 Edge attempt test failed');process.exitCode=1;});
