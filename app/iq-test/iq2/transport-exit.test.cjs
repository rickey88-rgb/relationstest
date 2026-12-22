/* eslint-disable @typescript-eslint/no-require-imports -- isolated browser storage and deferred network response. */
const assert=require('node:assert/strict'),path=require('node:path');
const load=require('./load.cjs')({'../../_lib/testAccounts/directPublic':{directCustomerEnabled:()=>true,directEndpoint:()=> 'https://synthetic.supabase.co'}});
const {forgetIq2Attempt,iq2Transport}=load(path.join(__dirname,'transport.ts'));
const tokenKey='rv-iq2-attempt-v1',snapshotKey='rv-iq2-snapshot-v1';
const id='11111111-1111-4111-8111-111111111111',other='22222222-2222-4222-8222-222222222222';
const token=id+'.'+'a'.repeat(43),otherToken=other+'.'+'b'.repeat(43);
const storage=new Map([[tokenKey,token],[snapshotKey,'old-snapshot'],['purchase','keep']]);
global.localStorage={getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,value),removeItem:key=>storage.delete(key)};

(async()=>{
  forgetIq2Attempt(other);
  assert.equal(storage.get(tokenKey),token);assert.equal(storage.get(snapshotKey),'old-snapshot');
  let resolve;
  const late=new Promise(done=>{resolve=done;});
  global.fetch=async()=>({ok:true,json:()=>late});
  const pending=iq2Transport({action:'answer',attemptId:id});
  forgetIq2Attempt(id);
  assert.equal(storage.has(tokenKey),false);assert.equal(storage.has(snapshotKey),false);
  resolve({attemptToken:token,snapshot:'late-snapshot'});
  await pending;
  assert.equal(storage.has(tokenKey),false);assert.equal(storage.has(snapshotKey),false);
  assert.equal(storage.get('purchase'),'keep');
  global.fetch=async()=>({ok:true,json:async()=>({attemptToken:otherToken,snapshot:'new-snapshot'})});
  await iq2Transport({action:'start'});
  assert.equal(storage.get(tokenKey),otherToken);assert.equal(storage.get(snapshotKey),'new-snapshot');
  console.log('PASS: confirmed exit removes only the abandoned attempt, rejects late responses, preserves purchases and permits a new attempt.');
})().catch(error=>{console.error(error.message);process.exitCode=1;});
