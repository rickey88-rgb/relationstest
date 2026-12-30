/* eslint-disable @typescript-eslint/no-require-imports -- isolated checkout and fulfilment test */
const test = require("node:test");
const assert = require("node:assert/strict");
const { randomBytes } = require("node:crypto");
const { readFileSync, existsSync } = require("node:fs");
const path = require("node:path");
const { PGlite } = require("@electric-sql/pglite");
const createLoader = require("../../../autism-test/test/test-loader.cjs");

test("Playbook sandbox, signed download, mail retries and refunds", async () => {
  const origin = "https://preview.example.test", id = "cs_test_book", amount = 19900, currency = "sek";
  const now = Math.floor(Date.now()/1000), random = () => randomBytes(32).toString("hex");
  const price = { id: "price_playbook", product: "prod_playbook", active: true, livemode: false,
    type: "one_time", tax_behavior: "inclusive", unit_amount: amount, currency };
  Object.assign(process.env, {
    VERCEL_ENV: "preview", OVERTHINKING_BOOK_STRIPE_TEST_MODE: "true", STRIPE_SECRET_KEY: "sk_test_" + random(),
    STRIPE_PAYMENT_PRODUCT_MAP_JSON: "{}", ADHD_PLAYBOOK_PRICE_ID: price.id, ADHD_PLAYBOOK_PRODUCT_ID: price.product,
    AUTH_SITE_URL: origin, NEXT_PUBLIC_SUPABASE_URL: "https://storage.example.test",
    BOOK_DELIVERY_START_AT: String(now - 100), OVERTHINKING_BOOK_STORAGE_SECRET_KEY: random(),
    AUDHD_RECOVERY_EMAIL_FROM: "test@example.test", RESEND_API_KEY: random(), BOOK_ACCESS_TOKEN_SECRET: random(),
    STRIPE_WEBHOOK_SECRET: random(), DATABASE_URL: "postgres://local-only",
    LEGAL_RESPONSIBLE_NAME: "Private Test Seller", LEGAL_BUSINESS_ADDRESS: "Test", ADHD_PLAYBOOK_CHECKOUT_ENABLED: "true",
    NEXT_PUBLIC_RV_TRAFFIC_CAMPAIGNS: JSON.stringify([{key:"testad", channel:"tiktok_promote"}]),
  });
  const session = { id, livemode: false, mode: "payment", status: "open", payment_status: "unpaid",
    payment_link: null, amount_total: amount, currency, expires_at: now+1800,
    customer_details:{email:"reader@example.test"}, url:"https://checkout.stripe.com/test", automatic_tax:{enabled:false}, total_details:{amount_tax:0} };
  const charge = {livemode:false, payment_intent:"pi_book", paid:true, captured:true, amount, currency,
    disputed:false, refunded:false, amount_refunded:0};
  const item = {price, quantity:1, amount_total:amount, currency};
  let created = 0, mail, attempts = 0, signed = 0;
  const stripe = {
    prices: {retrieve: async () => price},
    checkout:{sessions:{
      create: async input => {
        assert.deepEqual(input.line_items, [{price:price.id, quantity:1}]);
        assert.equal(input.automatic_tax.enabled, false);
        assert.equal(input.success_url, origin+"/adhd-playbook/tack");
        assert.equal(input.cancel_url, origin+"/adhd-playbook?avbrutet=1#kop");
        created++;
        session.metadata = input.metadata;
        return session;
      },
      retrieve: async () => session,
      listLineItems: async () => ({has_more:false, data:[item]}),
    }},
    paymentIntents:{retrieve:async () => ({id:"pi_book",livemode:false,status:"succeeded",currency,amount_received:amount,latest_charge:charge})},
  };
  const pg = new PGlite();
  const sql = connection => {
    const tag = async (parts,...values) => (await connection.query(parts.map((part,i)=>(i?"$"+i:"")+part).join(""),values)).rows;
    tag.begin = callback => pg.transaction(tx => callback(sql(tx)));
    return tag;
  };
  const localPdf = path.resolve(__dirname, "../../../../output/pdf/adhd-playbook/ADHD-Playbook.pdf");
  const pdf = existsSync(localPdf) ? readFileSync(localPdf) : Buffer.from("%PDF-test");
  const storage = {
    download:async key => { assert.equal(key,"v1/ADHD-Playbook.pdf");return {data:new Blob([pdf])}; },
    info:async () => ({data:{size:pdf.length,contentType:"application/pdf"}}),
    createSignedUrl:async (key,seconds,options) => {
      assert.equal(seconds,180);assert.equal(key,"v1/ADHD-Playbook.pdf");assert.equal(options.download,"ADHD-Playbook.pdf");
      signed++;
      return {data:{signedUrl:"https://storage.example.test/storage/v1/object/sign/"+key+"?token=fixture"}};
    },
  };
  try {
    await pg.exec("create role anon;create role authenticated;");
    await pg.exec(readFileSync(path.resolve(__dirname,"../../../../supabase/migrations/202611240001_book_email_deliveries.sql"),"utf8"));
    const load=createLoader({
      stripe:{default:class {constructor(){return stripe;}}},
      "./authSession.server":{authenticatedUser:async()=>null},
      "./paymentsDb.server":{paymentDatabase:()=>sql(pg)},
      "./audhdRecoveryEmail.server":{sendTransactionalRecoveryEmail:async message => {attempts++;mail=message;}},
      "@supabase/supabase-js":{createClient:()=>({storage:{from:()=>storage}})},
    });
    const lib = name=>load(path.resolve(__dirname,"../../../_lib/"+name+".ts"));
    const edition=lib("overthinkingBook.server").playbookEdition;
    if (!existsSync(localPdf)) {
      edition.pdfSize=pdf.length;
      edition.pdfSha256=require("node:crypto").createHash("sha256").update(pdf).digest("hex");
    }
    const route=load(path.join(__dirname,"route.ts"));
    const {bookPackageDownload,verifiedDeliveryOrder}=lib("bookDelivery.server");
    const {deliverBookEmail}=lib("bookDeliveryEmail.server");
    const {processStripeWebhookEvent}=lib("stripeWebhook.server");
    const input={consent:"pdf-direct-v1",tracking:true,channel:"tiktok_promote",campaign:"testad",amount:1};
    const post=(body=input,cookie="",from=origin)=>route.POST(new Request(origin+edition.book.api,{
      method:"POST",headers:{origin:from,"content-type":"application/json",cookie},body:JSON.stringify(body)}));
    assert.equal((await post({})).status,400);
    assert.equal((await post(input,"","https://other.example.test")).status,403);
    process.env.VERCEL_ENV="production";
    assert.equal((await post()).status,503);
    process.env.VERCEL_ENV="preview";
    price.tax_behavior="exclusive";
    assert.equal((await post()).status,503);
    price.tax_behavior="inclusive";
    const checkout=await post();
    assert.equal(checkout.status,200);
    assert.equal(session.metadata.rv_campaign,"testad");
    assert.equal(session.metadata.rv_channel,"tiktok_promote");
    const cookie=checkout.headers.get("set-cookie").split(";")[0];
    assert.equal((await post(input,cookie)).status,200);
    assert.equal(created,1);
    const get=(url=origin+"/api/books/delivery/adhd-playbook?guest=1",proof=cookie)=>
      bookPackageDownload(new Request(url,{headers:{cookie:proof}}),edition.book.id);
    assert.equal((await get(undefined,"")).status,401);
    assert.equal((await get()).status,403);
    Object.assign(session,{status:"complete",payment_status:"paid",payment_intent:"pi_book"});
    const records=new Set();
    const event={id:"evt_book",type:"checkout.session.completed",livemode:false,created:now,data:{object:session}};
    const webhook=()=>processStripeWebhookEvent(event,{
      retrieveSession:async()=>session,listLineItems:stripe.checkout.sessions.listLineItems,
      verifyPlaybook:s=>verifiedDeliveryOrder(stripe,s,edition.book),
      recordPayment:async payment=>{const duplicate=records.has(payment.checkoutSessionId);records.add(payment.checkoutSessionId);return {duplicate};},
    });
    item.quantity=2;
    await assert.rejects(webhook);
    assert.equal(records.size,0);
    item.quantity=1;
    for(const duplicate of [false,true]){
      const recorded=await webhook();
      assert.equal(recorded.duplicate,duplicate);
      assert.equal(recorded.productKey,"adhd_playbook");
      await deliverBookEmail(stripe,event,recorded.productKey);
    }
    assert.equal(attempts,1);
    assert.equal(mail.text.includes("199 kr") && mail.html.includes("ångerrätt"),true);
    for (const body of [mail.text, mail.html]) {
      assert.match(body, /Digital Service Inc · Relationsvarning/);
      assert.doesNotMatch(body, /Private Test Seller/);
      assert.match(body, /juridisk-information/);
    }
    const link=mail.text.match(/https:\/\/preview\.example\.test\/api\/books\/delivery\/[^\s]+/)[0];
    assert.equal((await get(link,"")).status,303);
    assert.equal((await get(link+"x","")).status,403);
    assert.equal((await get()).status,303);
    assert.equal((await (await post(input,cookie)).json()).kind,"guest_return");
    charge.refunded=true;
    assert.equal((await get(link,"")).status,403);
    assert.equal((await get()).status,403);
    assert.equal(signed,2);
  } finally {await pg.close();}
});

test("withdrawal is independent from checkout and returns a dated receipt only after acceptance", async () => {
  const origin="https://shop.example.test";
  let sent;
  const route=createLoader({
    "../../../../_lib/newsletterDb.server":{newsletterRateLimit:async()=>true},
    "../../../../_lib/audhdRecoveryEmail.server":{sendTransactionalRecoveryEmail:async message=>{sent=message;}},
  })(path.join(__dirname,"angra/route.ts"));
  const request = confirm => new Request(origin+"/api/books/adhd-playbook/angra", {
    method:"POST",headers:{origin,"content-type":"application/json"},
    body:JSON.stringify({name:"Test",email:"reader@example.test",date:"2026-12-01",confirm}),
  });
  process.env.AUTH_SITE_URL=origin;
  process.env.VERCEL_ENV="preview";
  assert.equal((await route.POST(request(true))).status,503);
  process.env.VERCEL_ENV="production";
  assert.equal((await route.POST(request(false))).status,400);
  assert.equal(sent,undefined);
  const response=await route.POST(request(true));
  assert.equal(response.status,200);
  assert.equal((await response.json()).receipt,sent.text);
  assert.equal(sent.text.includes("Mottaget (UTC)"),true);
});

test("playbook statistics migration accepts the purchase funnel and restricts clicks to this book",async()=>{
  const pg=new PGlite();
  try {
    await pg.exec("create schema rv_first_party;create table rv_first_party.product_day(product text,metric text constraint product_day_metric_check check(metric is not null));");
    await pg.exec(readFileSync(path.resolve(__dirname,"../../../../supabase/migrations/202612290001_adhd_playbook_metrics.sql"),"utf8"));
    for (const stage of ["product_landing_view","book_buy_click","book_checkout_start"]) {
      await pg.query("insert into rv_first_party.product_day values ('adhd_playbook',$1)",[stage]);
    }
    await pg.exec("insert into rv_first_party.product_day values ('persona_test','persona_start_click'), ('iq2_test','iq2_qualified');");
    await assert.rejects(pg.exec("insert into rv_first_party.product_day values ('persona_test','book_buy_click');"));
  } finally {await pg.close();}
});

test("production checkout is restricted to the verified allowlisted account until public sale", async () => {
  const {createHash}=require("node:crypto");
  const origin="https://www.relationsvarning.se";
  process.env.VERCEL_ENV="production";
  process.env.AUTH_SITE_URL=origin;
  process.env.ADHD_PLAYBOOK_PUBLIC_SALE="false";
  process.env.ADHD_PLAYBOOK_TEST_EMAIL_SHA256=createHash("sha256").update("pilot@example.test").digest("hex");
  let account=null, starts=0;
  const route=createLoader({
    "../../../_lib/overthinkingBook.server":{
      bookAccount:async()=>account, bookCheckoutEnabled:()=>true,
      guestBookCookieFrom:()=>null, playbookEdition:{cookie:"pilot"},
      startGuestBookCheckout:async()=>{starts++;return {result:{kind:"guest_return"}};},
    },
  })(path.join(__dirname,"route.ts"));
  const request=()=>new Request(origin+"/api/books/adhd-playbook",{method:"POST",headers:{origin,"content-type":"application/json"},body:JSON.stringify({consent:"pdf-direct-v1"})});
  assert.equal((await route.POST(request())).status,403);
  account={verifiedEmail:"other@example.test"};
  assert.equal((await route.POST(request())).status,403);
  account={verifiedEmail:"pilot@example.test"};
  assert.equal((await route.POST(request())).status,200);
  assert.equal(starts,1);
  process.env.ADHD_PLAYBOOK_PUBLIC_SALE="true";
  account=null;
  assert.equal((await route.POST(request())).status,200);
  assert.equal(starts,2);
});
