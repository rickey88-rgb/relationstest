/* eslint-disable @typescript-eslint/no-require-imports -- Executable Node CommonJS test harness. */
// Run: node app/autism-test/test/flow.test.cjs
// Integration harness for the actual client page and unchanged payment hook.
// Browser/clock boundaries are controlled; no Stripe charge or GA request is made.
const assert = require('node:assert/strict');
const path = require('node:path');
const key='relationsvarning_autism_state_v1';
function mount({data=new Map(),paid=false,blocked=false,recovery=null,recoveryUnlocked=false}={}) {
  const slots=[],pending=[],timers=new Map(),listeners=new Map(),events=[],checkoutNavigations=[];
  let cursor=0,dirty=true,tree,clock=0,sequence=0;
  const env={data,blocked,events,calculations:[]};
  global.localStorage={getItem:k=>{if(env.blocked)throw Error('blocked');return data.get(k)??null;},setItem:(k,v)=>{if(env.blocked)throw Error('blocked');data.set(k,v);},removeItem:k=>{if(env.blocked)throw Error('blocked');data.delete(k);}};
  const query=recovery?`?recovery=${recovery}`:(paid?'?paid=true':'');
  global.window={location:{href:'https://relationsvarning.se/autism-test/test'+query,pathname:'/autism-test/test',search:query},scrollTo:()=>{},history:{replaceState:(...args)=>{const url=args[2];window.location.href='https://relationsvarning.se'+url;window.location.search=new URL(window.location.href).search;}},addEventListener:(name,fn)=>listeners.set(name,fn),removeEventListener:name=>listeners.delete(name)};
  window.location.assign=url=>{window.location.href=url;};
  global.fetch=async url=>{if(url==='/api/test-accounts/autism/capabilities')return{ok:true,json:async()=>({checkout:false})};assert.equal(url,'/api/autism-recovery/status');return{ok:true,json:async()=>({unlocked:recoveryUnlocked})};};
  global.setTimeout=(fn,delay)=>{const id=++sequence;timers.set(id,{at:clock+delay,fn});return id;};
  global.clearTimeout=id=>timers.delete(id);
  const react={
    useState:initial=>{const index=cursor++;if(!slots[index])slots[index]={value:typeof initial==='function'?initial():initial};return [slots[index].value,value=>{const next=typeof value==='function'?value(slots[index].value):value;if(next!==slots[index].value){slots[index].value=next;dirty=true;}}];},
    useRef:value=>{const index=cursor++;if(!slots[index])slots[index]={current:value};return slots[index];},
    useMemo:fn=>fn(),
    useEffect:(fn,deps)=>{const index=cursor++;const old=slots[index];if(!old||!deps||deps.some((d,i)=>!Object.is(d,old.deps[i]))){slots[index]={deps,cleanup:old?.cleanup};pending.push(()=>{slots[index].cleanup?.();slots[index].cleanup=fn();});}},
  };
  const tracking={answer:(...args)=>events.push(['answer',...args]),purchase:()=>events.push(['purchase']),checkout:navigate=>{events.push(['checkout']);checkoutNavigations.push(navigate);},restart:()=>events.push(['restart']),paywallRef:()=>{}};
  function PaywallCheckoutCTA({onClick,label,trustText}){return{type:'div',props:{children:[{type:'button',props:{onClick,children:label}},{type:'p',props:{children:`🔒 ${trustText}`}}]}};}
  const model=require('./test-loader.cjs')()(path.join(__dirname,'model.ts'));
  const load=require('./test-loader.cjs')({react,'./model':{...model,calculate:answers=>{env.calculations.push([...answers]);return model.calculate(answers);}},'../../_analytics/useTestAnalytics':{useTestAnalytics:(id,total)=>{assert.equal(id,'autism_test');assert.equal(total,30);return tracking;},useNpfResultMeasurement:()=>({ resultRef:()=>{},offerRef:()=>{} })},'./PaywallCheckoutCTA':{default:PaywallCheckoutCTA}});
  const Page=load(path.join(__dirname,'page.tsx')).default;
  function render(){let count=0;while(dirty||pending.length){if(++count>20)throw Error('render loop');if(dirty){dirty=false;cursor=0;tree=Page();}pending.splice(0).forEach(fn=>fn());}return tree;}
  function advance(ms){const target=clock+ms;for(;;){const next=[...timers].filter(([,t])=>t.at<=target).sort((a,b)=>a[1].at-b[1].at)[0];if(!next)break;clock=next[1].at;timers.delete(next[0]);next[1].fn();render();}clock=target;render();}
  function nodes(node=tree){if(!node||typeof node!=='object')return [];if(Array.isArray(node))return node.flatMap(n=>nodes(n ?? null));if(['PaywallCheckoutCTA','ReportView','NpfResult','NpfScores','NpfPremiumOffer','NpfEverydayStrategies'].includes(node.type?.name))return nodes(node.type(node.props));return[node,...nodes(node.props?.children ?? null)];}
  function text(node=tree){if(node==null||typeof node==='boolean')return '';if(typeof node!=='object')return String(node);if(Array.isArray(node))return node.map(n=>text(n ?? null)).join('');if(['PaywallCheckoutCTA','ReportView','NpfResult','NpfScores','NpfPremiumOffer','NpfEverydayStrategies'].includes(node.type?.name))return text(node.type(node.props));return text(node.props?.children ?? null);}
  function button(label){const found=nodes().find(n=>n.type==='button'&&text(n).trim()===label);assert(found,'Button: '+label);return found;}
  function click(label,detail=1){const b=button(label);assert(!b.props.disabled);b.props.onClick({detail});render();}
  async function settleRecovery(){await Promise.resolve();await Promise.resolve();render();}
  function completeCheckout(){const navigate=checkoutNavigations.shift();assert(navigate,'checkout navigation callback');navigate();}
  render();return {...env,env,render,advance,nodes,text,button,click,completeCheckout,listeners,settleRecovery};
}
const labels=['Aldrig','Sällan','Ibland','Ofta','Mycket ofta'];
function complete(app,answers){for(let n=0;n<30;n++){
  app.click(labels[answers[n]]);
  const selected=app.button(labels[answers[n]]);assert.equal(selected.props['aria-pressed'],true);assert.equal(selected.props.disabled,true);
  app.advance(219);assert.equal(app.button(labels[answers[n]]).props['aria-pressed'],true);
  app.advance(1);
}assert.equal(app.events.filter(e=>e[0]==='answer').length,30);}
let a=mount();complete(a,Array(30).fill(2));
assert(a.text().includes('Analyserar dina svar…'));assert(!a.text().includes('79 kr'));
a.advance(1000);assert(a.text().includes('Jämför mönster mellan sex områden…'));
a.advance(1000);assert(a.text().includes('Sammanställer din profil…'));
a.advance(999);assert(!a.text().includes('79 kr'));a.advance(1);
const rendered = a.nodes();
const freeResult = rendered.find(node => node.props?.['data-flow'] === 'free-result');
const premiumOffer = rendered.find(node => node.props?.['data-flow'] === 'premium-offer');
assert(freeResult && premiumOffer && rendered.indexOf(freeResult) < rendered.indexOf(premiumOffer));
assert(a.text(freeResult).includes('Måttligt autismrelaterat mönster'));
assert(a.text(freeResult).includes('50 / 100'));
assert(a.text(freeResult).includes('Socialt samspel'));
assert(a.text(premiumOffer).includes('79 kr inkl. moms'));
assert(a.text().includes('Självtestet är inte diagnostiskt.'));
assert(a.text().includes('🔒 Engångsbetalning · Ingen prenumeration'));
for(const forbidden of ['Bred kombinerad profil','Din övergripande profil','Vardagsstrategier att prova'])assert(!a.text().includes(forbidden),forbidden+' leaked before payment');
const checkout=a.button('Köp premiumrapporten');checkout.props.onClick();checkout.props.onClick();a.render();
assert.equal(a.events.filter(e=>e[0]==='checkout').length,1);
assert.equal(window.location.href,'https://relationsvarning.se/autism-test/test');
a.completeCheckout();
assert.equal(window.location.href,"https://buy.stripe.com/bJe6oGfpn2o1egT1ws0gw0A");
assert.deepEqual(JSON.parse(a.data.get(key)).answers,Array(30).fill(2));
a=mount({data:a.data,paid:true});assert(a.text().includes('Ditt test är upplåst'));assert(a.text().includes('Din övergripande profil'));assert(a.text().includes('50 / 100'));
assert(!a.text().includes('Köp premiumrapporten'));assert.equal(a.data.get(key+':paid'),'true');
a=mount({data:a.data});assert(a.text().includes('Din övergripande profil'));a.click('Börja om');assert(a.text().includes('Ditt test är upplåst'));
a=mount();complete(a,[...Array(5).fill(4),...Array(25).fill(0)]);a.advance(3000);
assert(a.text().includes('20 / 100'));
assert(a.text().includes('Helheten ligger lågt. Dina svar om hur sociala situationer fungerar för dig ligger däremot högt.'));
assert(a.text().includes('Svagt autismrelaterat mönster'));assert(a.text().includes('Socialt samspel'));assert(a.text().includes('100 / 100'));
a.env.blocked=true;a.click('Köp premiumrapporten');assert(!a.events.some(e=>e[0]==='checkout'));assert(a.text().includes('kunde sparas säkert'));
a=mount({blocked:true,paid:true});assert(a.text().includes('Ditt test är upplåst'));assert(window.location.search.includes('paid=true'));a.click('Aldrig');a.advance(220);assert(a.text().includes('Fråga 2'));
a=mount();complete(a,Array(30).fill(4));a.advance(3000);assert(a.text().includes('Mycket tydligt autismrelaterat mönster'));
a=mount();for(let n=0;n<30;n++){a.click('Ibland',n===0?1:2);a.button('Ibland').props.onClick({detail:3});a.render();assert.equal(a.events.filter(e=>e[0]==='answer').length,n+1);a.advance(220);}assert(a.text().includes('Analyserar dina svar…'));assert.equal(a.calculations.at(-1).length,30);assert(a.calculations.at(-1).every(answer=>answer===2));assert.equal(a.events.filter(e=>e[0]==='answer').length,30);a.advance(3000);assert.equal(a.text().split('Köp premiumrapporten').length-1,1);assert.equal(a.events.filter(e=>e[0]==='answer').length,30);
void (async()=>{
  const recovered=mount({recovery:'success',recoveryUnlocked:true});await recovered.settleRecovery();
  assert(recovered.text().includes('Ditt test är upplåst – du behöver inte betala igen.'));
  complete(recovered,Array(30).fill(2));
  assert(recovered.text().includes('Din övergripande profil'));assert(!recovered.text().includes('Köp premiumrapporten'));
  const invalid=mount({recovery:'success',recoveryUnlocked:false});await invalid.settleRecovery();
  assert(invalid.text().includes('Recovery-länken är ogiltig eller har gått ut.'));
  assert.equal(JSON.parse(invalid.data.get(key)).unlocked,false);
  console.log('PASS: actual page flow, 30 answers, 220 ms pressed state, 3-second transition, free result before the offer, isolated high scoring area, premium report gated, checkout guard, saved answers, paid return, reload, restart entitlement, blocked storage, signed recovery unlock and invalid-link rejection.');
})().catch(error=>{console.error(error);process.exitCode=1;});
