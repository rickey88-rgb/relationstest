/* eslint-disable @typescript-eslint/no-require-imports -- isolated client and server retry regression. */
const assert = require('node:assert/strict');
const path = require('node:path');
const load = require('./load.cjs');
const server = load();
const {createSession} = server(path.join(__dirname, 'session.ts'));
const {mutate, view} = server(path.join(__dirname, 'engine.server.ts'));
const session = createSession('synthetic-connection-test', Date.now());
const storage = new Map(), listeners = new Map();
const pendingKey = 'rv-iq2-unsent';
let responseFailures = [], posts = 0;
const questionStage = () => null;
const globals = {fetch:global.fetch, document:global.document, window:global.window, sessionStorage:global.sessionStorage};

global.window = {
  scrollTo() {},
  addEventListener(name, callback) {listeners.set(name, callback);},
  removeEventListener(name) {listeners.delete(name);},
};
global.document = {visibilityState:'visible', addEventListener(){}, removeEventListener(){}};
global.sessionStorage = {getItem:key=>storage.get(key)??null, setItem:(key,value)=>storage.set(key,value), removeItem:key=>storage.delete(key)};
global.fetch = async (_url, init) => {
  if(init.body){
    posts++;
    const body = JSON.parse(init.body);
    const failure = responseFailures.shift();
    if(failure==='before')throw Error('Connection interrupted before write');
    mutate(session, body, Date.now());
    if(failure==='after')throw new DOMException('signal timed out','TimeoutError');
  }
  return {ok:true, json:async()=>view(session, Date.now())};
};

// Render the real Engine with lightweight hook state and the actual server
// mutation, while injecting controlled loss of the HTTP acknowledgment.
function mount(){
  let slot=0;
  const hooks=[], effects=[];
  const same=(a,b)=>a&&b&&a.length===b.length&&a.every((x,i)=>x===b[i]);
  const react={
    useState(initial){const i=slot++;if(!(i in hooks))hooks[i]=initial;return [hooks[i],value=>{hooks[i]=typeof value==='function'?value(hooks[i]):value;}];},
    useRef(initial){const i=slot++;return hooks[i]??(hooks[i]={current:initial});},
    useCallback(callback,deps){const i=slot++;if(!same(hooks[i]?.deps,deps))hooks[i]={callback,deps};return hooks[i].callback;},
    useEffect(callback,deps){const i=slot++;if(!same(hooks[i]?.deps,deps)){hooks[i]?.cleanup?.();hooks[i]={deps};effects.push(()=>{hooks[i].cleanup=callback();});}},
  };
  const noop=()=>null;
  const Engine=load({react,'./Memory':noop,'./Analysis':noop,'./Intro':noop,'./Paywall':noop,
    './QuestionLayout':{QuestionStage:questionStage,TestHeader:noop,ConnectionNotice:noop},'./iq2.module.css':{},'./testUx.module.css':{},
    '../../_analytics/testEvents':{},'../../_lib/testAccounts/directClient':{}})(path.join(__dirname,'Engine.tsx')).default;
  function find(node){if(!node||typeof node!=='object')return;if(Array.isArray(node)){for(const child of node){const found=find(child);if(found)return found;}return;}return node.type===questionStage?node.props:find(node.props?.children);}
  return {render(){slot=0;const element=Engine({preview:true});effects.splice(0).forEach(effect=>effect());return find(element);},unmount(){for(const hook of hooks)hook?.cleanup?.();}};
}
const settle=()=>new Promise(resolve=>setTimeout(resolve,200));

async function main(){
  let app=mount();
  try{
    app.render();await settle();let question=app.render();assert.equal(question.question.id,'abstract-1');
    responseFailures=['after','after'];
    const first=question.onAnswer(0),duplicate=question.onAnswer(1);
    await Promise.all([first,duplicate]);await settle();
    assert.equal(posts,2);assert.equal(session.index,1);assert.equal(session.answers[0].value,0);
    assert.equal(JSON.parse(storage.get(pendingKey)).questionId,'abstract-1');
    question=app.render();assert(question.disabled);assert(question.error);assert(JSON.stringify(question.error).includes('Ditt val finns kvar'));assert(!JSON.stringify(question.error).includes('signal timed out'));
    listeners.get('online')();await settle();question=app.render();
    assert.equal(posts,3);assert.equal(session.index,1);assert.equal(session.answers[0].value,0);
    assert.equal(question.question.id,'numeric-1');assert(!storage.has(pendingKey));

    responseFailures=['before','before'];await question.onAnswer(1);await settle();assert.equal(session.index,1);
    assert.equal(JSON.parse(storage.get(pendingKey)).questionId,'numeric-1');
    app.unmount();app=mount();app.render();await settle();question=app.render();
    assert.equal(session.index,2);assert.equal(question.question.id,'spatial-1');assert(!storage.has(pendingKey));
    assert.equal(session.deadline-session.startedAt,35*60*1000);assert.equal(posts,6);
    console.log('PASS: lost acknowledgment, double click, online retry and reload before write preserve the exact response, deadline and progression.');
  }finally{app.unmount();Object.assign(global,globals);}
}
main().catch(error=>{console.error(error.message);process.exitCode=1;});
