/* eslint-disable @typescript-eslint/no-require-imports -- isolated effect/timer contract, no browser automation. */
const assert=require('node:assert/strict'),path=require('node:path');
const original={setTimeout,clearTimeout,matchMedia:global.matchMedia};
try{
 for(const reduced of [false,true])for(const readyInitially of [false,true]){
  let now=0,index=0,dirty=false,ready=readyInitially,completed=0;const state=[],effects=[],scheduled=new Map();let sequence=0;
  global.matchMedia=()=>({matches:reduced});global.setTimeout=(fn,delay)=>{const id=++sequence;scheduled.set(id,{fn,at:now+delay});return id;};global.clearTimeout=id=>scheduled.delete(id);
  const react={useState(value){const slot=index++;if(!(slot in state))state[slot]=value;return [state[slot],next=>{state[slot]=next;dirty=true;}];},useEffect(fn,deps){const slot=index++,old=effects[slot];if(!old||deps.some((x,i)=>x!==old.deps[i]))effects[slot]={fn,deps,pending:true,cleanup:old?.cleanup};}};
  const Component=require('./load.cjs')({'react':react,'./analysis.module.css':{}})(path.join(__dirname,'Analysis.tsx')).default;
  const done=()=>completed++;
  function render(){do{dirty=false;index=0;Component({ready,done});for(const e of effects)if(e?.pending){e.pending=false;e.cleanup?.();e.cleanup=e.fn();}}while(dirty);}
  function advance(time){while(true){const next=[...scheduled].filter(([,v])=>v.at<=time).sort((a,b)=>a[1].at-b[1].at)[0];if(!next)break;now=next[1].at;scheduled.delete(next[0]);next[1].fn();render();}now=time;}
  render();advance((reduced?800:5000)-1);assert.equal(completed,0);advance(reduced?800:5000);assert.equal(completed,readyInitially?1:0,'animation cannot reveal results before the server is ready');if(!ready){ready=true;render();}assert.equal(completed,1);for(const e of effects)e?.cleanup?.();assert.equal(scheduled.size,0);
 }
 console.log('PASS: analysis waits for saved server results, supports 5-second/reduced-motion timing, and cleans up timers.');
}finally{Object.assign(global,original);}
