/* eslint-disable @typescript-eslint/no-require-imports */
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const load=require('./load.cjs')();const get=n=>load(path.join(__dirname,n));
const {bank,publicQuestion,auditSpatial,finalSolutions,permutations}=get('bank.server.ts');
const g=get('geometry.ts'),{AREAS,VERSION,DURATION}=get('types.ts'),{score,teaser,exampleReport}=get('scoring-v1.server.ts');
const {createSession,timerPhase}=get('session.ts'),{view,mutate}=get('engine.server.ts'),{percentile}=get('statistics.ts');
const previousLaunchFlag=process.env.IQ2_LAUNCH_APPROVED;process.env.IQ2_LAUNCH_APPROVED='true';
assert.equal(get('availability.server.ts').iq2PublicEnabled(),true);assert.equal(get('engine.server.ts').commerceEnabled(),true);
if(previousLaunchFlag===undefined)delete process.env.IQ2_LAUNCH_APPROVED;else process.env.IQ2_LAUNCH_APPROVED=previousLaunchFlag;
assert.equal(bank.length,48);assert.equal(new Set(bank.map(q=>q.id)).size,48);assert.equal(g.rotations.length,24);assert(auditSpatial());
for(const area of AREAS){const qs=bank.filter(q=>q.area===area);assert.equal(qs.length,8);assert.deepEqual(qs.map(q=>q.difficulty),[1,2,2,3,3,4,4,5]);}
const positions=[];
for(const q of bank){assert.equal(q.weight,1);assert.equal(q.calibration,null);assert(q.explanation.length>25);assert.equal(q.version,VERSION.questions);const p=publicQuestion(q);for(const field of ['correct','explanation','sequence','weight','calibration','audit'])assert(!Object.hasOwn(p,field));if(q.memory){assert.equal(q.sequence.length,q.memory.count);assert.equal(q.options.length,0);continue;}assert.equal(q.options.length,['abstract','spatial'].includes(q.area)?6:4);assert.equal(new Set(q.options.map(o=>JSON.stringify(o))).size,q.options.length,q.id);assert(q.options[q.correct]);positions.push(q.correct);}
assert(new Set(positions).size===6);
for(const area of ['numeric','verbal','logic']){const choices=bank.filter(q=>q.area===area).map(q=>q.correct);assert.notDeepEqual(choices.slice(0,4),choices.slice(4),area+' must not repeat a four-answer cycle');}
const verbalAnswers=['kupa','vikt','viskning','verktyg – hammare','produkt','fyra lika långa sidor – kvadrat','Minst ett förslag har stöd.','Den som kan bedöma förbättringen har granskat båda versionerna.'];
bank.filter(q=>q.area==='verbal').forEach((q,i)=>assert.equal(q.options[q.correct].text,verbalAnswers[i]));
const logicAnswers=['Liv har en nyckel.','Ingen bricka i lådan är rund.','Sensorn har inte aktiverats.','B','A och C har samma tillstånd.','D','C och D','F'];
bank.filter(q=>q.area==='logic').forEach((q,i)=>assert.equal(q.options[q.correct].text,logicAnswers[i]));
const bits=v=>v.bits;
for(const q of bank.filter(q=>q.area==='abstract')){
 const cells=q.cells.map(c=>c?bits(c):null),answer=bits(q.options[q.correct]);assert.equal(cells.at(-1),null);
 if(q.type==='overlay'||q.type==='multiple-rules'||q.id==='abstract-3')for(let r=0;r<3;r++){const a=cells[r*3],b=cells[r*3+1],actual=r===2?answer:cells[r*3+2];const expected=q.id==='abstract-3'?a|b:q.type==='overlay'?a^b:g.rotateBits(a)^b;assert.equal(actual,expected,q.id);}
 if(q.id==='abstract-4'||q.id==='abstract-5')for(let r=0;r<3;r++){const a=cells[r*3],b=cells[r*3+1],c=r===2?answer:cells[r*3+2];assert.equal(b,q.id==='abstract-4'?g.rotateBits(a):g.mirrorBits(a));assert.equal(c,g.rotateBits(b));}
 if(q.id==='abstract-1')assert.deepEqual([...cells.slice(0,8),answer],[1,3,7,8,24,56,64,192,448]);
 if(q.id==='abstract-2')assert.deepEqual([...cells.slice(0,8),answer],Array.from({length:9},(_,i)=>1<<i));
 if(q.type==='sequence'){const seq=[...cells.slice(0,-1),answer];for(let i=1;i<seq.length;i++)assert.equal(seq[i],g.rotateBits(seq[i-1])^16);}
}
for(const q of bank.filter(q=>q.type==='folding'))assert.deepEqual(q.options.map(o=>g.validFaces(q.stimulus.cells,o.faces)),q.options.map((_,i)=>i===q.correct));
const mirrored=bank.find(q=>q.id==='spatial-8');assert(!g.equivalent(mirrored.stimulus.cubes,mirrored.options[mirrored.correct].cubes));
assert.equal(bank.find(q=>q.type==='formation').stimulus.cubes.length,9);
// Recalculate from the stated premises, independently of the stored answer indices.
const equations=[];for(let circle=0;circle<=20;circle++)for(let triangle=0;triangle<=20;triangle++)for(let square=0;square<=20;square++)if(circle+triangle===11&&triangle+square===13&&square+circle===16)equations.push([circle,triangle,square]);
assert.deepEqual(equations,[[7,4,9]]);let recurrence=3;for(let n=1;n<6;n++)recurrence+=3+2*n;
const expectedNumeric=[13+3,26+11,3*6+3,((13+5)/2)*((13-5)/2),7**2+1**2,equations[0][0]*equations[0][2]-equations[0][1],recurrence,192];bank.filter(q=>q.area==='numeric').forEach((q,i)=>assert.equal(Number(q.options[q.correct].text),expectedNumeric[i]));
for(const n of [3,5]){const q=bank.find(q=>q.id==='numeric-'+n);for(let r=0;r<2;r++){const [x,y,z]=q.cells.slice(r*3,r*3+3).map(v=>Number(v.text));assert.equal(z,n===3?x*y+x:x*x+y*y);}}
let a=3,b=1;for(let i=0;i<6;i++)[a,b]=[a+b,a-b];assert.equal(a*b,192);
const triple=[];for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<2;c++)if(a+b===1&&(!a||c)&&(!c||!b))triple.push([a,b,c]);assert.deepEqual(triple,[[0,1,0],[1,0,1]]);
const truth=[];for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<2;c++)for(let d=0;d<2;d++)if(a+b+c+d===2&&a===b&&b===1-c&&c===Number(a!==d)&&d===1-a)truth.push([a,b,c,d]);assert.deepEqual(truth,[[0,0,1,1]]);
const order4=permutations(['A','B','C','D']).filter(p=>p.indexOf('A')<p.indexOf('C')&&p.indexOf('B')===p.indexOf('A')+1&&p.indexOf('D')<p.indexOf('A'));assert.deepEqual(order4,[['D','A','B','C']]);
const order5=permutations(['A','B','C','D','E']).filter(p=>p[2]==='C'&&p.indexOf('A')<p.indexOf('B')&&p.indexOf('D')===p.indexOf('B')+1&&![0,4].includes(p.indexOf('E')));assert.deepEqual(order5,[['A','E','C','B','D']]);assert.equal(finalSolutions.length,2);assert(finalSolutions.every(p=>p.at(-1)==='F'));
const correct=bank.map(q=>({value:q.correct,ms:1000})),wrong=bank.map(q=>({value:typeof q.correct==='number'?(q.correct+1)%q.options.length:Array(q.memory.count).fill(0),ms:1000}));
const profiles={low:wrong,average:correct.map((a,i)=>i%2?a:wrong[i]),high:correct.map((a,i)=>i%8===7?wrong[i]:a),veryHigh:correct,uneven:correct.map((a,i)=>bank[i].area==='spatial'?a:wrong[i]),even:correct.map((a,i)=>i%8<4?a:wrong[i]),incomplete:correct.slice(0,12),interrupted:correct.map((a,i)=>bank[i].area==='memory'?{value:null,ms:1000,interrupted:true}:a),timeout:[]};
for(const [name,answers] of Object.entries(profiles)){const r=score(answers);assert.equal(r.iq,null);assert.equal(r.percentile,null);assert.equal(r.raw,r.axes.filter(a=>a.area!=='memory').reduce((n,a)=>n+a.correct,0));const t=teaser(r);assert.deepEqual(Object.keys(t).sort(),['answered','areas','eligible','observation']);assert.equal(JSON.stringify(r),JSON.stringify(score(answers)),name);}
assert.equal(score(correct).raw,40);assert.equal(score(profiles.interrupted).raw,40);assert.equal(score(profiles.interrupted).interrupted,8);assert(score(profiles.even).even);assert(score(profiles.incomplete).limited);assert.equal(percentile(100),50);assert.equal(percentile(115),84.1);assert.equal(percentile(118),88.5);
// Original area-grouped order must remain available for attempts started before the redesign.
const session={...createSession('synthetic',1000),versions:VERSION,answers:[]};let now=1000;
for(let i=0;i<48;i++){const q=bank[i];let v=view(session,now);assert.equal(v.index,i);assert(!JSON.stringify(v).includes('explanation'));if(q.memory){assert.throws(()=>mutate(session,{action:'answer',index:i,value:q.correct},now));const started=mutate(session,{action:'memory',index:i},now);assert.deepEqual(started.sequence,q.sequence);assert.throws(()=>mutate(session,{action:'memory',index:i},now));assert.throws(()=>mutate(session,{action:'answer',index:i,value:q.correct},now));now+=10000;}now+=100;mutate(session,{action:'answer',index:i,value:q.correct},now);const count=session.answers.length;mutate(session,{action:'answer',index:i,value:0},now+1);assert.equal(session.answers.length,count);}
assert(view(session,now).finished);assert.equal(score(session.answers).raw,40);assert(!Object.hasOwn(view(session,now),'report'));
const timeout={...createSession('timeout',1000),versions:VERSION,answers:[]};mutate(timeout,{action:'answer',index:0,value:0},1100);assert(view(timeout,1000+DURATION).finished);assert.equal(timeout.answers.length,48);assert.equal(timeout.answers[1].value,null);
assert.equal(timerPhase(600001),'normal');assert.equal(timerPhase(600000),'warning');assert.equal(timerPhase(299999),'danger');assert.equal(timerPhase(60000),'urgent');
const {createIqPdf,shareSvg}=get('exports.ts');const output=path.resolve('output/iq2');fs.mkdirSync(output,{recursive:true});
for(let i=0;i<3;i++){const r=exampleReport(i),pdf=createIqPdf(r);assert.equal(pdf.getNumberOfPages(),5);fs.writeFileSync(path.join(output,`exempel-${i+1}.pdf`),Buffer.from(pdf.output('arraybuffer')));for(const kind of ['iq','signature','strengths'])for(const portrait of [false,true]){const svg=shareSvg(r,kind,portrait);assert(svg.includes(`height="${portrait?1920:1080}"`));assert(!/email|userId|session|token|@/.test(svg));fs.writeFileSync(path.join(output,`${i+1}-${kind}-${portrait?'portrait':'square'}.svg`),svg);}}
fs.writeFileSync(path.join(output,'question-audit.json'),JSON.stringify(bank.map(q=>({id:q.id,type:q.type,level:q.difficulty,automatedChecks:'passed for this test suite; see assertions for scope',manualReviewRecord:'docs/iq-2-question-review.md',externalReview:'not performed',empiricalDifficulty:'not calibrated'})),null,2));
console.log('PASS: 48 items, 24 rotations, cube nets, matrix rules, arithmetic, exhaustive logic, 9 profiles, private teaser, timer, replay/double-write protection, 3 PDFs and 18 share SVGs.');
