/* eslint-disable @typescript-eslint/no-require-imports */
const test=require("node:test"),assert=require("node:assert/strict"),path=require("node:path");
const {createRuntime,root}=require("../runtime.cjs");
const product="persona_test";
test("IPIP follows normal encrypted purchase, delivery, recovery, ownership and revocation",async()=>{
  const r=await createRuntime({"server-only":{}});
  try {
    const {reportVersion}=r.load(path.join(root,"app/persona/_ipip/score.ts"));
    const questionVersion=require("./reference.json").dataset_version;
    const payload={questionVersion,reportVersion,answers:Array.from({length:120},(_,i)=>1+i%5)};
    const request={action:"checkout",product,expectedAmount:7900,consent:"test-guest-processing-v1",payload};
    const status=async body=>(await r.request(body)).status;
    assert.equal(await status(request),503);
    process.env.TEST_ACCOUNTS_PERSONA_IPIP_ENABLED="true";
    process.env.TEST_ACCOUNTS_PERSONA_V61_ONLY="true";
    const caps=await (await r.request({action:"capabilities"})).json();
    assert.deepEqual(caps.tests.find(m=>m.product===product).checkoutReportVersions,[reportVersion]);
    for(const override of [{paid:true},{answers:payload.answers.slice(1)},{answers:Array(120).fill(null)},{questionVersion:"other"},{reportVersion:"other"}]){
      assert.equal(await status({...request,payload:{...payload,...override}}),503);
    }
    assert.equal(await status({...request,expectedAmount:1}),409);
    assert.equal(await status({...request,consent:null}),400);
    r.setPrice(9900);assert.equal(await status(request),503);r.setPrice(7900);
    assert.equal(r.sessions.size,0);
    const response=await r.request(request);
    assert.equal(response.status,201);
    const receipt=await response.json(),{id,secret}=receipt,row=await r.store.attempt(id);
    assert.ok(!row.ciphertext.includes("answers"));
    assert.equal(row.report_version,reportVersion);
    const guest=()=>r.request({action:"guest",product,id},null,secret);
    assert.equal((await guest()).status,503);
    await assert.rejects(()=>r.recovery.indexGuestRecovery(row.session_id));
    assert.equal(r.outbox.length,0);
    r.pay({row});
    const event=JSON.stringify({id:"evt_ipip",object:"event",type:"checkout.session.completed",data:{object:r.sessions.get(row.session_id)}});
    const signature=r.webhookSdk.webhooks.generateTestHeaderString({payload:event,secret:r.webhookSecret});
    const notify=sig=>r.handler(new Request("https://persona-fixture.supabase.co/functions/v1/customer-tests/stripe-webhook",{
      method:"POST",headers:{"stripe-signature":sig},body:event}));
    assert.equal((await notify("invalid")).status,400);
    r.setMailFailure(true);
    assert.equal((await notify(signature)).status,503);
    assert.equal((await guest()).status,200);
    r.setMailFailure(false);
    assert.equal((await notify(signature)).status,200);
    assert.equal(r.outbox.length,1);
    assert.match(r.outbox[0].text,/Hämta PDF/);
    assert.ok(r.outbox[0].text.includes("/mina-sidor#report?id="+id+"&product=persona_test"));
    const paid=await (await guest()).json();
    assert.equal(paid.result.sections[1].blocks.length,30);
    assert.equal(paid.answers.length,120);
    assert.equal((await r.request({action:"guest",product,id},null,"invalid")).status,503);
    const consent=r.load(path.join(root,"app/_lib/testAccounts/adapter.ts")).consentVersion;
    assert.equal((await r.request({action:"save",product,id,consent},r.token,secret)).status,200);
    const open=()=>r.request({action:"open",product,id},r.token);
    assert.equal((await r.request({action:"open",product,id},r.otherToken)).status,503);
    process.env.TEST_ACCOUNTS_PERSONA_IPIP_ENABLED="false";
    assert.deepEqual((await (await open()).json()).result,paid.result);
    const charge=r.intents.get(r.sessions.get(row.session_id).payment_intent).latest_charge;
    charge.disputed=true;assert.equal((await guest()).status,503);
    charge.disputed=false;charge.amount_refunded=1;
    assert.equal((await open()).status,503);
    assert.equal(await r.store.owned(id,r.owner),null);
  } finally {await r.close();}
});
