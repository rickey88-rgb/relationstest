/* eslint-disable @typescript-eslint/no-require-imports */
// Only run on an isolated throwaway checkout configured according to docs/persona-ipip.md.
// Route every remote request into the existing in-process PGlite/Stripe fixture. No live services.
const {chromium}=require("playwright"),assert=require("node:assert/strict");
const {createRuntime}=require("../runtime.cjs");
const base="http://127.0.0.1:3183";
const bank=require("./reference.json");
let stage="start";
(async()=>{
  const browser=await chromium.launch({channel:"chrome"});
  const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:"block"});
  const runtime=await createRuntime({"server-only":{}});
  try {
    process.env.TEST_ACCOUNTS_PERSONA_IPIP_ENABLED="true";
    const cors={"Access-Control-Allow-Origin":base,"Access-Control-Allow-Headers":"content-type,x-test-possession,x-region,authorization","Access-Control-Allow-Methods":"POST, OPTIONS","Cache-Control":"no-store"};
    let receipt,unhandled=0;
    await page.route("**/*",async route=>{
      const req=route.request(),url=new URL(req.url());
      if(url.origin===base)return route.continue();
      if(url.hostname==="persona-fixture.supabase.co"&&url.pathname==="/functions/v1/customer-tests"){
        if(req.method()==="OPTIONS")return route.fulfill({status:204,headers:cors});
        const data=req.postDataJSON();
        const response=await runtime.request(data,null,req.headers()["x-test-possession"]);
        const json=await response.json();
        if(data.action==="checkout"&&response.status===201)receipt={id:json.id,row:await runtime.store.attempt(json.id)};
        return route.fulfill({status:response.status,headers:cors,json});
      }
      if(url.hostname==="checkout.stripe.com"&&receipt){
        return route.fulfill({contentType:"text/html",body:"<h1>Isolerat betalprov</h1>"});
      }
      // Existing shared footer on Mina sidor embeds a static Stripe Climate badge.
      // Abort it too. Any variation or extra query parameter is an unexpected destination.
      if(url.href==="https://climate.stripe.com/badge/7HtcA4?theme=light&size=small&locale=sv-SE"
        && req.method()==="GET" && !req.postData() && !req.headers().referer?.includes("#"))return route.abort();
      unhandled++;return route.abort();
    });
    stage="render";
    // A valid browser draft may show the free overview only. It never grants access.
    await page.addInitScript(version=>localStorage.setItem("rv-persona-ipip-"+version,JSON.stringify({
      answers:Array.from({length:120},(_,i)=>1+i%5),index:119,result:true,review:true,
      version,expires:Date.now()+3600000,
    })),bank.dataset_version);
    await page.goto(base+"/persona/test");
    const buy=page.getByRole("button",{name:/Köp min rapport/});
    await buy.waitFor();
    assert.ok(await buy.isDisabled());
    stage="consent and checkout";
    await page.locator("form input[type=checkbox]").first().check();
    await buy.click({timeout:12000});
    await page.getByText("Isolerat betalprov").waitFor();
    assert.equal(runtime.sessions.size,1);
    stage="pending guest";
    await page.goto(base+"/mina-sidor#attempt="+receipt.id);
    await page.waitForTimeout(1400);
    assert.equal(await page.locator("[data-paid-analysis]").count(),0);
    stage="verify";
    runtime.pay(receipt);
    await runtime.recovery.indexGuestRecovery(receipt.row.session_id);
    assert.equal(runtime.outbox.length,1);
    stage="reopen";
    const delivery = new URL(runtime.outbox[0].text.match(/https:\/\/[^\s]+#report\?[^\s]+/)[0]);
    await page.goto(base + delivery.pathname + delivery.hash);
    await page.getByText("Din personliga rapport",{exact:true}).waitFor();
    assert.equal(await page.locator("article section[id^=kapitel]").count(),11);
    assert.equal(await page.locator("#kapitel-1 h3").count(),31);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    stage="pdf";
    const [download]=await Promise.all([page.waitForEvent("download"),page.getByRole("button",{name:/Hämta PDF/}).click()]);
    await download.saveAs(".private/paid-fixture.pdf");
    const [brief]=await Promise.all([page.waitForEvent("download"),page.getByRole("button",{name:/Spara sammanfattningen som PDF/}).click()]);
    await brief.saveAs(".private/paid-fixture-brief.pdf");
    await page.reload();
    await page.locator("#kapitel-10").waitFor();
    assert.equal(runtime.outbox.length,1);
    stage="refund";
    runtime.intents.get(runtime.sessions.get(receipt.row.session_id).payment_intent).latest_charge.refunded=true;
    await page.reload();await page.waitForTimeout(1250);
    assert.equal(await page.locator("[data-paid-analysis]").count(),0);
    stage="outbound requests";assert.equal(unhandled,0);
    console.log("PASS isolated browser checkout, pending, verified delivery, Mina sidor PDF and refund");
  } finally {await browser.close();await runtime.close();}
})().catch(err=>{console.error("FAIL",stage,err.name);process.exitCode=1;});
