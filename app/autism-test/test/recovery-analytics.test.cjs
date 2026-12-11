/* eslint-disable @typescript-eslint/no-require-imports -- Executable Node CommonJS test harness. */
// Run: node app/autism-test/test/recovery-analytics.test.cjs
// Exercise the unchanged shared hook with autism keys and a controlled browser/storage.
const assert = require('node:assert/strict');
const path = require('node:path');
const key='relationsvarning_autism_state_v1';
function environment({paid=false,blocked=false,silent=false}={}) {
  const data=new Map(), listeners=new Map(), effects=[], state=[];
  let unlocked=false;
  global.localStorage={getItem:k=>{if(blocked)throw Error('blocked');return data.get(k)??null;},setItem:(k,v)=>{if(blocked)throw Error('blocked');if(!silent)data.set(k,v);},removeItem:k=>data.delete(k)};
  global.window={location:{href:'https://relationsvarning.se/autism-test/test'+(paid?'?paid=true':''),search:paid?'?paid=true':''},history:{replaceState:(...args)=>{const url=args[2];window.location.href='https://relationsvarning.se'+url;window.location.search=new URL(window.location.href).search;}},addEventListener:(name,fn)=>listeners.set(name,fn),removeEventListener:name=>listeners.delete(name)};
  const react={useRef:v=>({current:v}),useState:v=>{const index=state.length;state.push(v);return[v,next=>{state[index]=next;}];},useEffect:fn=>effects.push(fn)};
  const load=require('./test-loader.cjs')({react});
  const m=load(path.join(__dirname,'../../_components/usePaymentRecovery.ts'));
  const hook=m.usePaymentRecovery(key,false,value=>unlocked=value);
  const cleanup=effects.map(fn=>fn());
  return {data,listeners,state,hook,m,get unlocked(){return unlocked;},cleanup:()=>cleanup.forEach(fn=>fn?.())};
}
const saved={version:1,answers:Array(30).fill(2),index:29,unlocked:false};
let e=environment();
e.data.set('relationsvarning_adhd_state_v1:paid','true');
assert(e.hook.prepareCheckout(saved));
assert.deepEqual(JSON.parse(e.data.get(key)),saved);
assert(!e.hook.prepareCheckout(saved),'duplicate checkout rejected');
e.data.set(key+':paid','true');e.listeners.get('storage')({key:key+':paid'});
assert(e.unlocked,'old tab synchronizes');assert(!e.hook.prepareCheckout(saved));
assert.equal(e.data.get('relationsvarning_adhd_state_v1:paid'),'true');
e.cleanup();assert.equal(e.listeners.size,0);
e=environment({paid:true});assert(e.unlocked);assert.equal(e.data.get(key+':paid'),'true');assert(!e.hook.prepareCheckout(saved));
const persisted=e.data.get(key+':paid');
e=environment();e.data.set(key+':paid',persisted);e.listeners.get('pageshow')();assert(e.unlocked,'reload recovery');
e=environment({blocked:true});assert(!e.hook.prepareCheckout(saved));assert(e.state.some(v=>String(v).includes('kunde sparas')));
e=environment({silent:true});assert(!e.hook.prepareCheckout(saved),'silent storage failures rejected');
e=environment({blocked:true,paid:true});assert(e.unlocked);assert(window.location.search.includes('paid=true'));assert(!e.hook.prepareCheckout(saved));
e=environment();assert(!e.hook.prepareCheckout({...saved,answers:Array(30).fill(-1)}));

const metrics = [];
const load = require('./test-loader.cjs')({
  './analytics': { productStatisticsPreference: () => 'granted' },
  './firstParty': { isNpfStatisticsProduct: () => true, isProductMetricFor: () => true,
    sendProductMetric(product, event) { metrics.push({ product, event }); return Promise.resolve(true); }},
});
const tracking = load(path.join(__dirname,'../../_analytics/testEvents.ts'));
tracking.purchaseEvent('autism_test');
tracking.purchaseEvent('autism_test');
assert.deepEqual(metrics, [], 'an old paid return cannot manufacture a purchase or refund statistic');
console.log('PASS: existing recovery and checkout guards, without client-side purchase events.');
