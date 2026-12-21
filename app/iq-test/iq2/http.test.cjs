/* eslint-disable @typescript-eslint/no-require-imports -- Loopback synthetic test, never a live payment. */
const assert=require('node:assert/strict');
const load=require('./load.cjs')(),path=require('node:path');const {bank}=load(path.join(__dirname,'bank.server.ts')),{orderedIds,CURRENT_ORDER}=load(path.join(__dirname,'order.ts'));
const base='http://127.0.0.1:3010';let cookie='';
async function call(body,origin=base){const response=await fetch(base+'/api/iq2',{method:body?'POST':'GET',headers:{...(body?{'Content-Type':'application/json',Origin:origin}:{}),...(cookie?{Cookie:cookie}:{})},body:body?JSON.stringify(body):undefined});const set=response.headers.get('set-cookie');if(set)cookie=set.split(';')[0];return {response,value:await response.json()};}
function safe(v){for(const key of ['iq','percentile','raw','report','correct','explanation','axes','strongest','weakest'])assert(!Object.hasOwn(v,key),key);if(v.question)for(const key of ['correct','explanation','sequence','weight'])assert(!Object.hasOwn(v.question,key),key);}
(async()=>{
 assert.deepEqual((await call()).value,{idle:true});assert.equal((await call({action:'start'},'https://attacker.invalid')).response.status,403);
 const first=await call({action:'start'});assert.equal(first.response.status,200);let v=first.value;const deadline=v.deadline;assert.equal(v.index,0);assert.equal(v.order,CURRENT_ORDER);assert(first.response.headers.get('set-cookie').includes('HttpOnly'));safe(v);
 assert.equal((await call({action:'start'})).value.deadline,deadline);assert.equal((await call({action:'new'})).response.status,409);
 assert.equal((await call({action:'answer',index:0,value:0,attemptId:'wrong'})).response.status,409);
 assert.equal((await call({action:'answer',index:0,value:9,attemptId:v.attemptId,questionId:v.question.id})).response.status,409);
 assert.equal((await call({action:'answer',index:0,value:0,attemptId:v.attemptId,questionId:'wrong-id'})).response.status,409);
 for(let i=0;i<48;i++){
  assert.equal(v.index,i);safe(v);const q=bank.find(q=>q.id===orderedIds[i]);assert.equal(v.question.id,q.id);let value=q.correct;const bind={index:i,attemptId:v.attemptId,questionId:q.id};
  if(q.memory){assert.equal(v.memoryStarted,false);assert.equal((await call()).value.memoryStarted,false);const started=await call({action:'memory',...bind});assert.deepEqual(started.value.sequence,q.sequence);assert.equal((await call({action:'memory',...bind})).response.status,409);assert.equal((await call({action:'answer',value,...bind})).response.status,409);const duration=q.memory.mode==='positions'?q.memory.on:q.memory.count*(q.memory.on+q.memory.gap)-q.memory.gap;await new Promise(r=>setTimeout(r,duration+100));}
  const body={action:'answer',value,...bind};const replies=i===10?await Promise.all([call(body),call(body)]):[await call(body)];assert(replies.every(r=>r.response.status===200));v=replies[0].value;assert.equal(v.deadline,deadline);if(!v.finished)assert.equal(v.index,i+1);const restored=(await call()).value;assert.equal(restored.index,v.index);assert.equal(restored.deadline,deadline);
 }
 assert(v.finished);assert.equal(v.teaser.answered,48);assert.equal(v.teaser.areas,6);assert.equal(v.commerce,false);safe(v);
 assert.equal((await call({action:'reference',attemptId:v.attemptId,kind:'clinical',value:110,year:2020,consent:false})).response.status,409);
 const ref={action:'reference',attemptId:v.attemptId,kind:'online',value:110,year:2020,consent:true};assert.deepEqual((await call(ref)).value,{saved:true});safe((await call()).value);
 assert.deepEqual((await call({action:'withdraw',attemptId:v.attemptId})).value,{saved:true});safe((await call()).value);
 assert.equal((await fetch(base+'/api/iq2/checkout',{method:'POST',headers:{Origin:base,'Content-Type':'application/json',Cookie:cookie},body:JSON.stringify({consent:true,paid:true})})).status,503);
 const second=(await call({action:'new'})).value;assert.notEqual(second.attemptId,v.attemptId);assert.equal(second.index,0);assert.equal((await call({action:'answer',index:0,value:0,attemptId:v.attemptId})).response.status,409);
 const oversized=await fetch(base+'/api/iq2',{method:'POST',headers:{Origin:base,'Content-Type':'application/json',Cookie:cookie},body:JSON.stringify({action:'answer',padding:'x'.repeat(5000)})});assert([400,413].includes(oversized.status));
 console.log('PASS: complete 48-question HTTP journey; standard memory exposure; reload; concurrent duplicates; private unpaid responses; CSRF; attempt binding; payload limits; disabled sales; distinct new attempt.');
})().catch(()=>{console.error('FAIL: IQ 2.0 loopback journey. No credentials or response payloads logged.');process.exitCode=1;});
