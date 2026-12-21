/* eslint-disable @typescript-eslint/no-require-imports -- isolated database and synthetic authorization. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{PGlite}=require('@electric-sql/pglite'),loader=require('./load.cjs');
const load=loader(),get=n=>load(path.join(__dirname,n)),{bank}=get('bank.server.ts'),{MODEL}=get('theory.server.ts'),{createSession}=get('session.ts');
const sample={...createSession('12345678-1234-4234-8234-123456789012',Date.now()),finished:true,index:48,calibrationConsent:true,answers:bank.map(q=>({value:q.correct,ms:1000})),checkoutSecret:'synthetic-possession-never-archive',externalReference:{kind:'clinical',value:110,year:2020,consent:true}};
(async()=>{
 let access='login',reads=0;const apiLoader=loader({'../../../kontrollcenter/access.server':{controlcenterAccess:async()=>access},'../../../iq-test/iq2/calibration.server':{...get('calibration.server.ts'),calibrationSessions:async()=>{reads++;return [sample];}}});
 const route=apiLoader(path.resolve('app/api/kontrollcenter/iq2/route.ts')),url='https://example.invalid/api/kontrollcenter/iq2';
 for(const [role,status] of [['login',401],['denied',403],['unavailable',503]]){access=role;assert.equal((await route.GET(new Request(url))).status,status);}assert.equal(reads,0);
 access='allowed';let res=await route.GET(new Request(url));assert.equal(res.status,200);assert.match(res.headers.get('cache-control'),/no-store/);const value=await res.json();assert.equal(value.eligible,1);assert.equal(value.references.clinical,1);assert(!JSON.stringify(value).includes(sample.id));assert(!JSON.stringify(value).includes(sample.checkoutSecret));
 res=await route.POST(new Request(url,{method:'POST',headers:{Origin:'https://attacker.invalid','Content-Type':'application/json'},body:JSON.stringify({items:MODEL.items})}));assert.equal(res.status,403);
 res=await route.POST(new Request(url,{method:'POST',headers:{Origin:'https://example.invalid','Content-Type':'application/json'},body:JSON.stringify({items:MODEL.items.map(x=>({...x,b:x.b+.5}))})}));assert.equal(res.status,200);assert.equal((await res.json()).simulation.n,1);
 const database=new PGlite();try{
  await database.exec('create role anon;create role authenticated;');await database.exec(fs.readFileSync(path.resolve('migrations/20261219_iq2_calibration.sql'),'utf8'));
  const sql=async(parts,...vals)=>(await database.query(parts.reduce((s,p,i)=>s+(i?'$'+i:'')+p,''),vals)).rows;
  process.env.IQ2_CALIBRATION_ENABLED='true';process.env.TEST_ACCOUNTS_ENCRYPTION_KEY=Buffer.alloc(32,9).toString('base64url');
  const a=loader({'../../_lib/testAccounts/store.server':{db:()=>sql}})(path.join(__dirname,'archive.server.ts'));
  await a.archiveSession(sample,false);await a.archiveSession(sample,false);assert.equal((await sql`select id from iq2_calibration_samples`).length,1);
  const stored=(await a.archivedSessions(false))[0];assert.equal(stored.answers.length,48);assert.equal(stored.externalReference.kind,'clinical');assert.equal(stored.checkoutSecret,undefined);
  for(const role of ['anon','authenticated']){await database.exec('set role '+role);await assert.rejects(database.query('select * from iq2_calibration_samples'));await database.exec('reset role');}
  await a.archiveSession({...sample,calibrationConsent:false},false);assert.equal((await a.archivedSessions(false)).length,0);
  await a.archiveSession({...sample,startedAt:Date.now()-181*86400000},false);assert.equal((await a.archivedSessions(false)).length,0);await sql`delete from iq2_calibration_samples where expires_at<=now()`;assert.equal((await sql`select id from iq2_calibration_samples`).length,0);
 }finally{await database.close();}
 console.log('PASS: calibration admin authorization before reads, no individual identifiers, read-only simulation and origin checks, encrypted opt-in archive, no possession secrets archived, idempotency, RLS, withdrawal and expiry.');
})().catch(error=>{console.error('FAIL: calibration verification',error instanceof assert.AssertionError?error.message:'isolated test failed');process.exitCode=1;});
