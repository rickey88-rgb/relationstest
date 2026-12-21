/* eslint-disable @typescript-eslint/no-require-imports -- real HMAC, synthetic events and provider mocks. */
const assert=require('node:assert/strict'),path=require('node:path'),Stripe=require('stripe');
const secret='whsec_synthetic_not_real';process.env.STRIPE_WEBHOOK_SECRET=secret;process.env.DIRECT_CUSTOMER_TESTS_WEBHOOK_ENABLED='true';
const stripe=new Stripe('sk_test_synthetic'),indexed=[],receipts=[],ledger=new Set();let failReceipt=false,failVerify=false,forwarded=0;
const id='11111111-1111-4111-8111-111111111111';
const session={id:'cs_synthetic',status:'complete',payment_status:'paid',livemode:true,mode:'payment',client_reference_id:'ta:'+id,metadata:{rv_flow:'direct_customer_v1',rv_product:'iq_test',rv_report_version:'iq2-report-1'},customer_details:{email:'buyer@example.invalid'},amount_total:7900,currency:'sek'};
stripe.checkout.sessions.retrieve=async()=>session;
stripe.checkout.sessions.listLineItems=async()=>({data:[{price:{id:'price_synthetic',product:'prod_synthetic',unit_amount:7900},quantity:1}],has_more:false});
const load=require('./load.cjs')({
 './guestRecovery.server':{guestRecoveryEnabled:()=>true,indexGuestRecovery:async value=>{if(failVerify)throw Error('Payment denied');indexed.push(value);}},
 '../../iq-test/iq2/receipt.server':{sendIqReceipt:async value=>{receipts.push(value);if(failReceipt)throw Error('Retry mail');}},
 './paymentProductCatalog.server':{identifyPaymentProduct:()=> 'iq_test'},
 '../paymentsDb.server':{recordVerifiedStripePayment:async payment=>{assert.equal(payment.productKey,'iq_test');assert.equal(payment.amountTotalOre,7900);assert.equal(payment.currency,'sek');assert(!Object.hasOwn(payment,'answers'));const duplicate=ledger.has(payment.checkoutSessionId);ledger.add(payment.checkoutSessionId);return {duplicate};}},
});
const handle=load(path.resolve(__dirname,'../../_lib/testAccounts/directWebhook.server.ts')).directStripeWebhook;
async function send(signatureOverride){const payload=JSON.stringify({id:'evt_synthetic',type:'checkout.session.completed',created:1700000000,data:{object:session}});const signature=signatureOverride??stripe.webhooks.generateTestHeaderString({payload,secret});return handle(new Request('https://synthetic.invalid/stripe-webhook',{method:'POST',headers:{'stripe-signature':signature},body:payload}),stripe,async(url,request)=>{assert.equal(url,'https://www.relationsvarning.se/api/stripe/webhook');assert.equal(request.headers['stripe-signature'],signature);assert.equal(Buffer.from(request.body).toString(),payload);forwarded++;ledger.add(session.id);return {ok:true};});}
(async()=>{
 assert.equal((await send('invalid')).status,400);assert.equal(ledger.size,0);
 failVerify=true;assert.equal((await send()).status,503);assert.equal(ledger.size,0);failVerify=false;
 failReceipt=true;assert.equal((await send()).status,503);assert.equal(ledger.size,1);
 failReceipt=false;assert.equal((await send()).status,200);assert.equal(ledger.size,1);assert.equal((await send()).status,200);assert.equal(ledger.size,1);
 assert(receipts.every(value=>value===id));assert(indexed.every(value=>value===session.id));assert.equal(forwarded,3);
 console.log('PASS: IQ2 signed webhook, verified purchase before signed journal relay/mail, one payment record on retries, exact receipt purchase ID, retry on delivery outage. Synthetic providers only.');
})().catch(()=>{console.error('FAIL IQ2 webhook');process.exitCode=1;});
