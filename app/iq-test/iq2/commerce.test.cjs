/* eslint-disable @typescript-eslint/no-require-imports -- isolated Postgres and mocked providers; no network or charges. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{PGlite}=require('@electric-sql/pglite');
const createLoader=require('./load.cjs');
Object.assign(process.env,{TEST_ACCOUNTS_ENCRYPTION_KEY:Buffer.alloc(32,7).toString('base64url'),RESEND_API_KEY:'synthetic-not-real',AUDHD_RECOVERY_EMAIL_FROM:'support@example.invalid',TEST_GUEST_RECOVERY_ENABLED:'true',TEST_ACCOUNTS_STORAGE_MODE:'active',STRIPE_PAYMENT_PRODUCT_MAP_JSON:JSON.stringify({iq_test:{priceIds:['price_synthetic']}})});
let ownedReader=async()=>null,revoked=0;
let sql,phase='setup',enabled=true,refunded=false,erased=false,mailFailure=false;
const messages=[],requests=[],sessions=new Map();
const basePrice={id:'price_synthetic',active:true,livemode:true,type:'one_time',unit_amount:7900,currency:'sek',product:{active:true,metadata:{}}};let price=structuredClone(basePrice);
const stripe={prices:{retrieve:async()=>price},products:{retrieve:async()=>price.product},checkout:{sessions:{
 retrieve:async id=>sessions.get(id),
 create:async(params,options)=>{requests.push({params,options});const id='cs_synthetic_'+options.idempotencyKey.split(':').at(-1);if(!sessions.has(id))sessions.set(id,{...params,id,livemode:true,status:'open',url:'https://checkout.stripe.com/c/synthetic',customer_details:{email:'buyer@example.invalid'}});return sessions.get(id);},
}}};
const store={owned:(...args)=>ownedReader(...args),erase:async()=>{revoked++;},db:()=>sql,attempt:async id=>(await sql`select * from test_account_attempts where id=${id} and expires_at>now()`)[0]??null,bindCheckout:async(id,session)=>{const rows=await sql`update test_account_attempts set session_id=${session} where id=${id} and session_id is null returning id`;if(rows.length!==1)throw Error('Binding unavailable');}};
const payment={paymentConfig:()=>({price:'price_synthetic',live:true}),stripeClient:()=>stripe,verifyPayment:async row=>{if(refunded||sessions.get(row.session_id)?.payment_status!=='paid')throw Error('Payment revoked');return {intentId:'pi_synthetic',purchasedAt:new Date()};}};
const guards={active:()=>{},notErased:async()=>{if(erased)throw Error('Erased');}};
const real=createLoader(),types=real(path.join(__dirname,'types.ts')),crypto=real(path.join(__dirname,'../../_lib/testAccounts/crypto.server.ts'));
const report=real(path.join(__dirname,'scoring.server.ts')).exampleReport(0);delete report.example;
const {CURRENT_ORDER,CURRENT_PRESENTATION}=real(path.join(__dirname,'order.ts'));report.version={...report.version,order:CURRENT_ORDER,presentation:CURRENT_PRESENTATION};
const load=createLoader({
 '../../_lib/testAccounts/store.server':store,'../../_lib/testAccounts/service.server':guards,'../../_lib/testAccounts/payment.server':payment,
 '../../_lib/accountErasureJournal.server':{accountErasureIdentity:()=> 'synthetic-journal',assertErasureJournalAvailable:async()=>{}},
 '../../_lib/testAccounts/directPublic':{directPortalEnabled:()=>true},
 './engine.server':{commerceEnabled:()=>enabled},'./scoring.server':{score:()=>structuredClone(report)},
 './store.server':store,'./service.server':guards,'./payment.server':payment,
});
const commerce=load(path.join(__dirname,'commerce.server.ts')),receipt=load(path.join(__dirname,'receipt.server.ts')),recovery=load(path.join(__dirname,'../../_lib/testAccounts/guestRecovery.server.ts'));
const session={...real(path.join(__dirname,'session.ts')).createSession('synthetic',Date.now()),finished:true,checkout:'11111111-1111-4111-8111-111111111111',checkoutSecret:'a'.repeat(43),checkoutCreatedAt:Date.now()};
global.fetch=async(url,options)=>{assert.equal(url,'https://api.resend.com/emails');messages.push({body:JSON.parse(options.body),key:options.headers['Idempotency-Key']});if(mailFailure)throw Error('Synthetic timeout');return {ok:true};};
function connection(db){const tag=async(parts,...values)=>(await db.query(parts.reduce((s,p,i)=>s+(i?'$'+i:'')+p,''),values)).rows;tag.begin=fn=>db.transaction(tx=>fn(connection(tx)));return tag;}
(async()=>{const database=new PGlite();try{
 sql=connection(database);
 await database.exec('create role anon;create role authenticated;create schema auth;create table auth.users(id uuid primary key);');
 for(const name of ['202610260001_test_accounts.sql','202610310001_test_guest_recovery.sql'])await database.exec(fs.readFileSync(path.resolve(__dirname,'../../../supabase/migrations',name),'utf8'));
 await database.exec(fs.readFileSync(path.resolve(__dirname,'../../../migrations/20261217_iq2_sessions.sql'),'utf8'));
 await database.exec("create role rv_controlcenter_reader;create schema rv_controlcenter;create schema rv_first_party;create table rv_first_party.product_day(product text,metric text,constraint product_day_metric_check check (product='iq_test' and metric='test_start'));");
 await database.exec(fs.readFileSync(path.resolve(__dirname,'../../../migrations/20261221_iq2_version_statistics.sql'),'utf8'));
 phase='checkout guards';enabled=false;await assert.rejects(commerce.createIqCheckout(session,'https://www.relationsvarning.se'));enabled=true;
 for(const change of [{unit_amount:7800},{currency:'eur'},{livemode:false},{active:false},{type:'recurring'},{id:'price_other'},{product:{active:false}}]){price={...basePrice,...change};await assert.rejects(commerce.createIqCheckout(session,'https://www.relationsvarning.se'));}price=structuredClone(basePrice);
 assert.equal((await sql`select * from test_account_attempts`).length,0);
 phase='checkout idempotency and frozen report';
 const urls=await Promise.all([commerce.createIqCheckout(session,'https://www.relationsvarning.se'),commerce.createIqCheckout(session,'https://www.relationsvarning.se')]);assert.equal(urls[0],urls[1]);
 const row=await store.attempt(session.checkout),snapshot=crypto.unseal(row.ciphertext,crypto.context(row,row.id));
 assert.deepEqual(commerce.openIqPurchase(snapshot),report);assert.equal((await sql`select * from test_account_attempts`).length,1);
 const legacy=real(path.join(__dirname,'scoring-v1.server.ts')).exampleReport(0);delete legacy.example;const oldEnvelope={...snapshot,reportVersion:'iq2-report-1',report:legacy};assert.deepEqual(commerce.openIqPurchase(oldEnvelope),legacy);assert.equal(commerce.openIqPurchase(oldEnvelope).version.score,'iq2-raw-1');
 assert(requests.every(r=>r.params.metadata.rv_report_version===types.VERSION.report&&r.params.line_items[0].quantity===1));assert(requests.every(r=>r.options.idempotencyKey===requests[0].options.idempotencyKey));
 const previousCipher=row.ciphertext;await commerce.createIqCheckout(session,'https://www.relationsvarning.se');assert.equal((await store.attempt(row.id)).ciphertext,previousCipher);
 const checkout=sessions.get(row.session_id);checkout.status='expired';await assert.rejects(commerce.createIqCheckout(session,'https://www.relationsvarning.se'),commerce.CheckoutExpired);checkout.status='complete';checkout.payment_status='paid';
 phase='receipt retry';await recovery.indexGuestRecovery(row.session_id);mailFailure=true;await assert.rejects(receipt.sendIqReceipt(row.id));assert.equal(messages.length,1);
 mailFailure=false;await receipt.sendIqReceipt(row.id);assert.equal(messages.length,2);assert.deepEqual(messages[0],messages[1],'retry uses identical provider idempotency key and payload');
 await receipt.sendIqReceipt(row.id);assert.equal(messages.length,2,'already delivered receipt is not resent');
 assert.equal((await sql`select * from public.iq2_verified_sales`).length,1);
 const token=messages[1].body.text.match(/#recover\?token=([A-Za-z0-9_-]{43})/)[1];assert.equal(messages[1].body.to[0],'buyer@example.invalid');assert(messages[1].body.text.includes('79 kr'));
 const delivery=(await sql`select * from iq2_receipt_deliveries`)[0];assert.equal(delivery.ciphertext,null);assert(!JSON.stringify(delivery).includes(token));
 phase='receipt exact purchase and recovery';
 refunded=true;await assert.rejects(recovery.redeemGuestRecovery(token));refunded=false;erased=true;await assert.rejects(receipt.sendIqReceipt(row.id));erased=false;
 const restored=await recovery.redeemGuestRecovery(token);assert.equal(restored.id,row.id);assert.equal(restored.product,'iq_test');await assert.rejects(recovery.redeemGuestRecovery(token));
 assert.equal((await store.attempt(row.id)).ciphertext,previousCipher);
 phase='paid access boundary';
 const serviceLoader=createLoader({'./store.server':store,'./payment.server':payment,'./adapter':{assertFlag:()=>{},adapter:()=>({parse:()=>{throw Error('Legacy parser must not run');}})},'../accountErasureJournal.server':{accountErasureIdentity:()=> 'synthetic-journal',assertAccountStorageActive:()=>{},readAnalysisErasure:async()=>erased},'../../iq-test/iq2/commerce.server':commerce});
 const service=serviceLoader(path.join(__dirname,'../../_lib/testAccounts/service.server.ts'));
 assert.deepEqual((await service.guestForProduct(row.id,restored.secret,'iq_test')).result,report);
 await assert.rejects(service.guestForProduct(row.id,'x'.repeat(43),'iq_test'));await assert.rejects(service.guestForProduct(row.id,restored.secret,'autism_test'));
 refunded=true;await assert.rejects(service.guestForProduct(row.id,restored.secret,'iq_test'));refunded=false;
 phase='owned frozen report';const owner='22222222-2222-4222-8222-222222222222';
 const owned={...row,generation_id:row.analysis_id,ciphertext:crypto.seal(snapshot,crypto.context(row,row.analysis_id,owner,row.id))};
 ownedReader=async(id,user)=>id===row.id&&user===owner?owned:null;
 assert.deepEqual(await service.openForProduct(row.id,owner,'iq_test'),report);await assert.rejects(service.openForProduct(row.id,'wrong-owner','iq_test'));
 refunded=true;await assert.rejects(service.openForProduct(row.id,owner,'iq_test'));assert.equal(revoked,1);refunded=false;
 phase='receipt RLS and cleanup';await database.exec('set role anon');await assert.rejects(database.query('select * from iq2_receipt_deliveries'));await database.exec('reset role;set role authenticated');await assert.rejects(database.query('select * from iq2_receipt_deliveries'));await database.exec('reset role');
 await sql`delete from test_account_attempts where id=${row.id}`;assert.equal((await sql`select * from iq2_receipt_deliveries`).length,0);
 console.log('PASS: IQ2 price/product/currency guards, concurrent checkout idempotency, immutable encrypted reports, expired checkout, durable receipt retries, exact one-use recovery, paid access/refund/ownership boundaries, receipt RLS and cleanup. Isolated Postgres; mocked Stripe/Resend.');
 }finally{await database.close();}})().catch(()=>{console.error('FAIL IQ2 commerce phase: '+phase);process.exitCode=1;});
