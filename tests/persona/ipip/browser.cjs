/* eslint-disable @typescript-eslint/no-require-imports */
// Requires an isolated Next dev server on loopback with no external service configuration.
const {chromium,webkit}=require("playwright"),assert=require("node:assert/strict"),fs=require("node:fs");
const input=require("./reference.json");
const approved=require("./approved-sv.json");
const base="http://127.0.0.1:3182/persona";
const mode=process.argv.includes("--webkit"),edge=process.argv.includes("--edge");
const folder=".private/browser-"+(mode?"webkit":edge?"edge":"chrome");
fs.mkdirSync(folder,{recursive:true});
(async()=>{
  const browser=mode?await webkit.launch({executablePath:process.env.PERSONA_WEBKIT}):await chromium.launch({channel:edge?"msedge":"chrome"});
  try {
    const page=await browser.newPage({viewport:{width:375,height:812},hasTouch:true,isMobile:true});
    const errors=[],external=[];
    page.on("console",m=>{if(m.type()==="error"&&/hydrat/i.test(m.text()))errors.push("Hydration mismatch");});
    page.on("pageerror",e=>errors.push(e.name+":"+e.message.slice(0,70)));
    await page.route("**/*",route=>{
      const u=new URL(route.request().url());
      if(u.protocol==="blob:"||u.hostname==="127.0.0.1")return route.continue();
      external.push(u.hostname);return route.abort();
    });
    const check=async()=>assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    const shot=async n=>page.screenshot({path:folder+"/"+n+".png"});
    const button=name=>page.getByRole("button",{name,exact:true});
    async function checkOffer(area){
      const copy=await area.innerText();
      for(const field of [/tio kapitel/i,/personlighetsradar/i,/fördjupade helhetsanalysen/i,/separat PDF/i,/79 kr/]){
        assert.ok(field.test(copy),String(field));
      }
      assert.doesNotMatch(copy,/nio kapitel/i);
      const chapters=area.getByRole("list",{name:"Premiumrapportens tio kapitel"}).getByRole("listitem");
      assert.equal(await chapters.count(),10);
      assert.equal(await area.getByRole("img",{name:/^Personlighetsradar/}).count(),1);
      return {
        chapters:(await chapters.allTextContents()).map(text=>text.slice(1)),
        quote:(await area.locator("blockquote").innerText()).slice(1,-1)
      };
    }
    await page.goto(base);
    const offer=await checkOffer(page.locator("main"));
    assert.equal(await page.locator("h1").textContent(),"Vem är du egentligen?");
    assert.ok(await page.locator("header svg path").count()>4);
    await page.getByText("Inte övertygad?",{exact:true}).click();
    await page.waitForURL(base+"#rapport");
    await check();
    await page.getByRole("link",{name:/Starta testet/}).first().click();
    await page.waitForSelector("#fraga");
    const q=async i=>page.waitForFunction(t=>document.querySelector("#fraga")?.innerText.includes(t),approved[input.items[i-1].id] ?? input.items[i-1].draft_sv,{timeout:5000});
    await q(1);
    assert.deepEqual(await page.getByRole("group").getByRole("button").allTextContents(),input.response_scale.options.map(o=>o.value+o.label));
    await page.getByLabel("Spara mina svar i den här webbläsaren").check();
    await button("Hoppa över →").click();await q(2);
    await page.keyboard.press("2");await q(3);
    await page.keyboard.press("ArrowLeft");await q(2);
    await page.keyboard.press("5");await q(3);
    await page.reload();await q(3);
    console.log("PASS skip, edit and resume");
    for(let i=3;i<=120;i++){
      await q(i);
      if(i===28||i===58||i===88)await check();
      if(i===58)await shot("long");
      const value=1+(i*7%5);
      await button(input.response_scale.options[value-1].label).tap();
    }
    await q(1);
    await page.getByText("119 besvarade").waitFor();
    const resultHeading=page.getByRole("heading",{name:"Din personlighetsprofil",exact:true});
    const analysis=page.getByRole("heading",{name:"Din profil tar form."});
    await page.keyboard.press("3");
    await analysis.waitFor();
    const started=Date.now();
    await page.getByText("Vi samlar dina 120 svar").waitFor();
    await page.keyboard.press("ArrowLeft");
    await page.getByText("Vi väger samman 30 delområden").waitFor();
    await page.getByText("Vi jämför dina fem dimensioner").waitFor();
    await shot("analys");
    assert.equal(await page.locator("#premium").count(),0);
    await page.getByText("Din första insikt är klar").waitFor();
    await resultHeading.waitFor({timeout:3000});
    assert.ok(Date.now()-started>=4700 && Date.now()-started<6500);
    assert.ok(await resultHeading.evaluate(el=>el===document.activeElement));
    console.log("PASS analysis after final omission, then focused result");
    await check();await shot("result");
    assert.equal(await page.locator("meta[name=robots]").getAttribute("content"),"noindex, nofollow");
    await page.getByRole("button",{name:/Skapa ett resultatkort/}).click();
    await page.locator("fieldset input").first().check();
    const [download]=await Promise.all([page.waitForEvent("download"),button("Spara bild").click()]);
    await download.saveAs(folder+"/kort.png");
    assert.equal(fs.readFileSync(folder+"/kort.png").readUInt32BE(16),1080);
    assert.equal(fs.readFileSync(folder+"/kort.png").readUInt32BE(20),1440);
    await check();
    assert.equal(await page.getByRole("button",{name:/Köp min rapport/}).isDisabled(),true);
    await page.getByRole("link",{name:/Upptäck Persona Premium/}).click();
    await page.waitForURL(base+"/test#premium");
    const premium=page.locator("#premium");
    const chapters=premium.getByText("Se alla tio kapitel",{exact:true});
    const excerpt=premium.getByText("Se ett utdrag ur rapporten",{exact:true});
    await shot("premium");
    assert.equal(await page.locator('a[href*="/persona/dev-"]').count(),0);
    const cover=premium.getByRole("img",{name:/Fiktivt exempel på rapport och sammanfattning/});
    for(const width of [320,375,768,1280]){
      await page.setViewportSize({width,height:844});
      await check();
      assert.ok(await cover.evaluate(node=>{
        const link=node.getBoundingClientRect();
        const radar=node.querySelector("svg[role=img]").getBoundingClientRect();
        return radar.width>0 && radar.right<link.right && radar.bottom<link.bottom;
      }));
    }
    await page.setViewportSize({width:375,height:812});
    await chapters.click();await excerpt.click();
    assert.deepEqual(await checkOffer(premium),offer);
    await check();
    await chapters.click();await excerpt.click();
    await page.getByRole("link",{name:/Gå till köp/}).click();
    await page.waitForURL(base+"/test#kop-rapport");
    await page.getByRole("heading",{name:/Din rapport för/}).scrollIntoViewIfNeeded();
    await shot("paywall");
    await page.reload();
    await resultHeading.waitFor({timeout:4000});
    await page.getByRole("button",{name:/Gå tillbaka och ändra svar/}).click();
    await q(1);
    await page.keyboard.press("4");
    await resultHeading.waitFor({timeout:2000});
    await page.getByText("Radera svar och börja om").click();
    await button("Radera alla mina lokala svar").click();
    await q(1);await page.getByText("0 besvarade").waitFor();
    console.log("PASS 120 answers, result, paywall lock, PNG and deletion");
    await page.goto(base+"/dev-ipip");
    await page.waitForSelector("article");
    assert.deepEqual((await page.locator("article section h2").allTextContents()).slice(0,10),offer.chapters);
    assert.ok((await page.locator("#kapitel-9").innerText()).includes(offer.quote));
    await check();
    const [pdf]=await Promise.all([page.waitForEvent("download"),button("Hämta PDF ↓").click()]);
    await pdf.saveAs(folder+"/report.pdf");
    assert.equal(fs.readFileSync(folder+"/report.pdf").subarray(0,5).toString(),"%PDF-");
    const [brief]=await Promise.all([page.waitForEvent("download"),button("Spara sammanfattningen som PDF ↓").click()]);
    await brief.saveAs(folder+"/brief.pdf");
    assert.equal(fs.readFileSync(folder+"/brief.pdf").subarray(0,5).toString(),"%PDF-");
    for(const profile of ["variation","kontrast","samspel","tempo","fokus","neutral"]){
      await page.goto(base+"/dev-ipip?profil="+profile);
      await page.getByText("PERSONA – DIN PROFIL I KORTHET",{exact:true}).waitFor();
      assert.equal(await page.locator("#kapitel-1 h3").count(),31);
      assert.equal(await page.locator("#kapitel-0 svg polygon").count(),5);
      assert.equal(await page.locator("#kapitel-10 svg polygon").count(),5);
      await check();
    }
    for(const width of [320,360,390,428,768,1280]){
      await page.setViewportSize({width,height:840});
      for(const path of ["","/test","/dev-ipip"]){
        await page.goto(base+path);await page.waitForSelector(path==="/test"?"#fraga":"h1");await check();
      }
    }
    if(errors.length)console.log(errors.slice(0,2));
    assert.equal(errors.length,0);assert.equal(external.length,0);
    console.log("PASS PDF, responsive layouts at 6 widths and no external transfers");
  }finally{await browser.close();}
})().catch(err=>{console.error(err.name,err.message.split("\n")[0].slice(0,160),err.stack.split("\n").filter(l=>l.includes("browser.cjs")).at(-1));process.exitCode=1;});
