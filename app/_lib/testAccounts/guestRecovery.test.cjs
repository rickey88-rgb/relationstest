/* eslint-disable @typescript-eslint/no-require-imports -- isolated database and simulated Stripe/Resend, no network. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{PGlite}=require('@electric-sql/pglite');
const createLoader=require('../../autism-test/test/test-loader.cjs');
const id='11111111-1111-4111-8111-111111111111',generation='22222222-2222-4222-8222-222222222222';
const oldSecret='a'.repeat(43),messages=[];let refunded=false,erased=false,wrongEmail=false,mailMode='ok';
Object.assign(process.env,{ACCOUNT_PORTAL_ENABLED:'true',TEST_ACCOUNTS_STORAGE_MODE:'active',ACCOUNT_STORAGE_MODE:'active',TEST_ACCOUNTS_ENCRYPTION_KEY:Buffer.alloc(32,7).toString('base64url'),RESEND_API_KEY:'synthetic-not-real',AUDHD_RECOVERY_EMAIL_FROM:'support@example.invalid'});
const payments=new Map([['cs_live_synthetic',{id,product:'autism_test'}]]);
const stripe={checkout:{sessions:{retrieve:async session=>({id:session,metadata:{rv_flow:'direct_customer_v1'},client_reference_id:'ta:'+payments.get(session).id,customer_details:{email:wrongEmail?'other@example.invalid':'buyer@example.invalid'}})}}};
const load=createLoader({'./payment.server':{stripeClient:()=>stripe,verifyPayment:async row=>{assert.deepEqual(payments.get(row.session_id),{id:row.id,product:row.product});if(refunded)throw Error('Payment revoked');}},'./service.server':{active:()=>{},notErased:async()=>{if(erased)throw Error('Erased');}}});
const recovery=load(path.join(__dirname,'guestRecovery.server.ts')),crypto=load(path.join(__dirname,'crypto.server.ts'));
global.fetch=async(url,options)=>{assert.equal(url,'https://api.resend.com/emails');const body=JSON.parse(options.body);messages.push(body);assert.equal(body.to[0],'buyer@example.invalid');assert(!body.text.includes('autism'));if(mailMode==='timeout')throw Error('Synthetic timeout');return {ok:mailMode!=='reject'};};
function sql(connection,db){const tag=async(strings,...values)=>(await connection.query(strings.reduce((s,p,i)=>s+(i?'$'+i:'')+p,''),values)).rows;tag.begin=fn=>db.transaction(tx=>fn(sql(tx,db)));return tag;}
(async()=>{const db=new PGlite();try{
 await db.exec('create role anon; create role authenticated; create schema auth; create table auth.users(id uuid primary key);');
 for(const name of ['202610260001_test_accounts.sql','202610310001_test_guest_recovery.sql'])await db.exec(fs.readFileSync(path.resolve(__dirname,'../../../supabase/migrations',name),'utf8'));
 global.testAccountsSql=sql(db,db);
 await db.query(`insert into test_account_attempts values($1,$2,'autism_test','autism-questions-v1','autism-report-v1',$3,'synthetic-journal','v1.unchanged','cs_live_synthetic','price_synthetic',true,now(),now()+interval '1 hour')`,[id,generation,crypto.secretHash(oldSecret)]);
 await assert.rejects(recovery.indexGuestRecovery('cs_live_synthetic'));process.env.TEST_GUEST_RECOVERY_ENABLED='true';
 await recovery.indexGuestRecovery('cs_live_synthetic');await recovery.indexGuestRecovery('cs_live_synthetic');
 assert.equal((await db.query('select count(*)::int as n from test_guest_recovery')).rows[0].n,1);
 const indexed=(await db.query('select * from test_guest_recovery')).rows[0];assert(!JSON.stringify(indexed).includes('buyer@example.invalid'));
 await recovery.requestGuestRecovery('unknown@example.invalid');assert.equal(messages.length,0);
 assert.equal(await recovery.requestGuestRecovery(' Buyer@Example.Invalid '),undefined);assert.equal(messages.length,1);
 const token=messages[0].text.match(/#recover\?token=([A-Za-z0-9_-]{43})/)[1];
 assert.equal((await db.query('select token_hash from test_guest_recovery')).rows[0].token_hash,crypto.secretHash(token));
 assert(!JSON.stringify((await db.query('select * from test_guest_recovery')).rows).includes(token));
 await recovery.requestGuestRecovery('buyer@example.invalid');assert.equal(messages.length,1,'repeated requests cannot invalidate an active link or send duplicate mail');
 refunded=true;await assert.rejects(recovery.redeemGuestRecovery(token));refunded=false;
 erased=true;await assert.rejects(recovery.redeemGuestRecovery(token),undefined,'external erasure journal blocks a restored older backup containing guest ciphertext and an unused token');erased=false;
 await db.query('insert into test_account_erasure_receipts values($1,now())',[generation]);await assert.rejects(recovery.redeemGuestRecovery(token));await db.query('delete from test_account_erasure_receipts');
 wrongEmail=true;await assert.rejects(recovery.redeemGuestRecovery(token));wrongEmail=false;
 await assert.rejects(recovery.redeemGuestRecovery('forged'));
 const owner='33333333-3333-4333-8333-333333333333';await db.query('insert into auth.users values($1)',[owner]);
 await db.query("insert into test_account_purchases values($1,$2,'autism_test','cs_live_synthetic','price_synthetic','pi_synthetic',now(),3900,'sek')",[id,owner]);
 await assert.rejects(recovery.redeemGuestRecovery(token),undefined,'account-owned analyses must never transfer back to a guest');await db.query('delete from test_account_purchases');
 const before=(await db.query('select * from test_account_attempts')).rows[0];
 const outcomes=await Promise.allSettled([recovery.redeemGuestRecovery(token),recovery.redeemGuestRecovery(token)]);
 assert.equal(outcomes.filter(x=>x.status==='fulfilled').length,1,'only one concurrent redemption may succeed');
 const grant=outcomes.find(x=>x.status==='fulfilled').value;assert.equal(grant.id,id);assert.equal(grant.product,'autism_test');
 const after=(await db.query('select * from test_account_attempts')).rows[0];
 assert.equal(after.browser_hash,crypto.secretHash(grant.secret));assert.notEqual(after.browser_hash,before.browser_hash);
 const {browser_hash:old,...original}=before,{browser_hash:changed,...restored}=after;assert.notEqual(old,changed);assert.deepEqual(restored,original,'ciphertext, payment, versions and guest expiry unchanged');
 assert.equal((await db.query('select count(*)::int as n from test_account_purchases')).rows[0].n,0,'no account claim');
 assert.equal((await db.query('select count(*)::int as n from test_account_analyses')).rows[0].n,0,'no account storage');
 await assert.rejects(recovery.redeemGuestRecovery(token));
 await db.query("update test_guest_recovery set last_sent_at=now()-interval '2 minutes'");await recovery.requestGuestRecovery('buyer@example.invalid');assert.equal(messages.length,2);
 const token2=messages[1].text.match(/#recover\?token=([A-Za-z0-9_-]{43})/)[1];
 await db.query("update test_guest_recovery set token_expires_at=now()-interval '1 second'");await assert.rejects(recovery.redeemGuestRecovery(token2));
 await db.query("update test_guest_recovery set token_hash=null,token_expires_at=null,browser_hash_at_issue=null,last_sent_at=now()-interval '2 minutes',send_count=3");
 await recovery.requestGuestRecovery('buyer@example.invalid');assert.equal(messages.length,2,'hourly durable limit');
 await db.query("update test_guest_recovery set window_started_at=now()-interval '2 hours'");await recovery.requestGuestRecovery('buyer@example.invalid');assert.equal(messages.length,3);
 await db.query("update test_guest_recovery set token_expires_at=now()-interval '1 second',last_sent_at=now()-interval '2 minutes'");mailMode='reject';await recovery.requestGuestRecovery('buyer@example.invalid');assert.equal((await db.query('select token_hash from test_guest_recovery')).rows[0].token_hash,null,'definite rejection permits retry after cooldown');
 await db.query("update test_guest_recovery set last_sent_at=now()-interval '2 minutes'");mailMode='timeout';await recovery.requestGuestRecovery('buyer@example.invalid');assert((await db.query('select token_hash from test_guest_recovery')).rows[0].token_hash,'ambiguous timeout must not invalidate a possibly delivered link');mailMode='ok';
 const token3=messages.at(-1).text.match(/#recover\?token=([A-Za-z0-9_-]{43})/)[1];
 await db.query("update test_account_attempts set created_at=now()-interval '8 days',expires_at=now()-interval '1 day'");await assert.rejects(recovery.redeemGuestRecovery(token3));
 await db.exec('set role anon');await assert.rejects(db.query('select * from public.test_guest_recovery'));await db.exec('reset role;set role authenticated');await assert.rejects(db.query('select * from public.test_guest_recovery'));await db.exec('reset role');
 await db.query('delete from test_account_attempts where id=$1',[id]);assert.equal((await db.query('select count(*)::int as n from test_guest_recovery')).rows[0].n,0,'existing guest cleanup cascades recovery metadata');
 const client=createLoader({'@supabase/supabase-js':{}})(path.join(__dirname,'directClient.ts'));
 assert.equal(client.readGuestRecovery('#recover?token='+token),token);assert.equal(client.readGuestRecovery('#recover?token='+token+'&paid=true'),null);
 const related=[
  {id,product:'autism_test',session:'cs_live_synthetic'},
  {id:'44444444-4444-4444-8444-444444444444',product:'autism_test',session:'cs_second_autism'},
  {id:'55555555-5555-4555-8555-555555555555',product:'psychological_abuse_test',session:'cs_abuse'},
 ];
 for(const [index,{id,product,session}] of related.entries()){
  payments.set(session,{id,product});
  await db.query(`insert into test_account_attempts values($1,$2,$3,'questions-fixture','report-fixture',$4,
    'synthetic-journal','v1.unchanged',$5,'price_synthetic',true,now(),now()+interval '1 hour')`,
    [id,'66666666-6666-4666-8666-66666666666'+index,product,crypto.secretHash(oldSecret),session]);
  await recovery.indexGuestRecovery(session);
 }
 const {id:secondId,product:secondProduct}=related[1],second={id:secondId,product:secondProduct};
 const sentBefore=messages.length;
 await recovery.requestGuestRecovery('other@example.invalid',second);
 await recovery.requestGuestRecovery('buyer@example.invalid',{...second,product:related[2].product});
 await recovery.requestGuestRecovery('buyer@example.invalid',{id:'invalid'});
 assert.equal(messages.length,sentBefore,'wrong email, wrong product and malformed targets must not fall back to another purchase');
 await recovery.requestGuestRecovery('buyer@example.invalid',second);
 assert.equal(messages.length,sentBefore+1,'only the requested purchase sends a recovery message');
 const exactToken=messages.at(-1).text.match(/#recover\?token=([A-Za-z0-9_-]{43})/)[1];
 const exactGrant=await recovery.redeemGuestRecovery(exactToken);
 assert.deepEqual({id:exactGrant.id,product:exactGrant.product},second);
 const hashes=(await db.query('select id,browser_hash from test_account_attempts')).rows;
 for(const row of hashes)assert.equal(row.browser_hash,crypto.secretHash(row.id===second.id?exactGrant.secret:oldSecret));
 console.log('PASS: verified purchase email only, no account/original browser, hashed private one-use links, durable throttling, concurrent replay/refund/deletion/email-change/expiry denial, unchanged encrypted answers and retention, RLS and cleanup cascade. Synthetic data only.');
 }finally{delete global.testAccountsSql;await db.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
