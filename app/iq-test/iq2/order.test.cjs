/* eslint-disable @typescript-eslint/no-require-imports -- checks frozen display order and canonical scoring. */
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const load=require('./load.cjs')(),get=name=>load(path.join(__dirname,name));
const {bank,permutations}=get('bank.server.ts'),{AREAS,VERSION,DURATION}=get('types.ts'),{createSession}=get('session.ts'),{view,mutate}=get('engine.server.ts'),{score}=get('scoring.server.ts');
const {orderedIds,canonicalIds,displayIds,CURRENT_ORDER,CURRENT_PRESENTATION,LEGACY_ORDER,designVersion}=get('order.ts');
const {designQuestion}=get('presentation.server.ts'),{calibrationSummary}=get('calibration.server.ts');
assert.deepEqual(canonicalIds,bank.map(q=>q.id));assert.equal(orderedIds.length,48);assert.equal(new Set(orderedIds).size,48);assert.deepEqual([...orderedIds].sort(),[...canonicalIds].sort());
for(let block=0;block<4;block++)for(const area of AREAS)assert.equal(orderedIds.slice(block*12,block*12+12).filter(id=>id.startsWith(area+'-')).length,2);
for(const area of AREAS)assert.deepEqual(orderedIds.filter(id=>id.startsWith(area+'-')),canonicalIds.filter(id=>id.startsWith(area+'-')));
for(let i=1;i<48;i++)assert.notEqual(orderedIds[i].split('-')[0],orderedIds[i-1].split('-')[0]);
assert.deepEqual(displayIds(VERSION),canonicalIds);
const attempts=[];
for(const legacy of [false,true]){
  const session=createSession('synthetic-'+legacy,1000);if(legacy){session.versions=VERSION;session.answers=[];}
  let now=1000;
  for(let i=0;i<48;i++){
    const id=displayIds(session.versions)[i],q=bank.find(x=>x.id===id),v=view(session,now);assert.equal(v.question.id,id);assert(!('correct'in v.question));assert(!('sequence'in v.question));
    const bind={index:i,questionId:id};
    if(q.memory){assert.throws(()=>mutate(session,{...bind,action:'answer',value:q.correct},now));const got=mutate(session,{...bind,action:'memory'},now);assert.deepEqual(got.sequence,q.sequence);assert.throws(()=>mutate(session,{...bind,action:'memory'},now));now+=10000;}
    if(!legacy)assert.throws(()=>mutate(session,{...bind,questionId:'other-id',action:'answer',value:q.correct},now));
    const canonical=bank.indexOf(q),correct=canonical%3!==0;const value=correct?q.correct:typeof q.correct==='number'?(q.correct+1)%q.options.length:q.memory.mode==='positions'?[1,2,4,6,8,9]:Array(q.memory.count).fill(0);
    now+=100;mutate(session,{...bind,action:'answer',value},now);const snapshot=JSON.stringify(session.answers);mutate(session,{...bind,action:'answer',value:null},now+1);assert.equal(JSON.stringify(session.answers),snapshot);
  }
  const finished=view(session,now);assert(finished.finished);assert.equal(finished.teaser.answered,48);assert(!('result'in finished));assert.equal(session.result.version.order,legacy?LEGACY_ORDER:CURRENT_ORDER);assert.equal(session.result.total,score(session.answers).total);attempts.push(session);
}
assert.deepEqual(attempts[0].answers.map(a=>a.value),attempts[1].answers.map(a=>a.value));assert.equal(attempts[0].result.iq,attempts[1].result.iq);assert.equal(attempts[0].result.percentile,attempts[1].result.percentile);assert.equal(attempts[0].result.total,attempts[1].result.total);
assert(attempts[0].answers.every((a,i)=>a.itemId===canonicalIds[i]));
const timeout=createSession('timeout',1000);mutate(timeout,{action:'answer',index:0,questionId:orderedIds[0],value:bank[0].correct},1100);view(timeout,1000+DURATION);assert.equal(timeout.result.answered,1);assert(timeout.result.limited);assert.equal(timeout.answers.length,48);
for(const n of [4,6]){const q=bank.find(q=>q.id==='logic-'+n),newQuestion=designQuestion(q,CURRENT_PRESENTATION),old=designQuestion(q,'iq2-presentation-1');assert.equal(old.prompt,q.prompt);assert.equal(newQuestion.options[q.correct].text,n===4?'Bertil':'David');assert.equal(newQuestion.options.length,q.options.length);assert.equal(newQuestion.presentation.kind,'conditions');}
const names4=permutations(['Anna','Bertil','Clara','David']).filter(p=>p.indexOf('Anna')<p.indexOf('Clara')&&p.indexOf('Bertil')===p.indexOf('Anna')+1&&p.indexOf('David')<p.indexOf('Anna'));assert.equal(names4.length,1);assert.equal(names4[0][2],'Bertil');
const names5=permutations(['Anna','Bertil','Clara','David','Erik']).filter(p=>p[2]==='Clara'&&p.indexOf('Anna')<p.indexOf('Bertil')&&p.indexOf('David')===p.indexOf('Bertil')+1&&![0,4].includes(p.indexOf('Erik')));assert.equal(names5.length,1);assert.equal(names5[0].at(-1),'David');
const summary=calibrationSummary(attempts);assert.equal(summary.selected,1);assert.equal(summary.designs.length,2);assert.equal(calibrationSummary(attempts,undefined,{design:designVersion(VERSION)}).selected,1);
const out=path.resolve('output/iq2-ux-v3');fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'frageordning.json'),JSON.stringify(orderedIds.map((id,i)=>{const q=bank.find(q=>q.id===id);return {position:i+1,id,area:q.area,difficulty:q.difficulty,block:Math.floor(i/12)+1};}),null,2));
console.log('PASS: 48 stable IDs; four balanced blocks; original and new order yield identical canonical answers and scores; duplicate/incorrect ID, timeout, names, report version and calibration isolation.');
