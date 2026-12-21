/* eslint-disable @typescript-eslint/no-require-imports */
const test=require("node:test"),assert=require("node:assert/strict"),path=require("node:path"),fs=require("node:fs");
const load=require("../../../app/autism-test/test/test-loader.cjs")();
const api=name=>load(path.resolve(__dirname,"../../../app/persona/_ipip",name+".ts"));
const {example,samples}=api("example"),{pdf}=api("pdf"),{chapters}=api("settings");
const {questions,facetNames}=api("bank"),{buildReport}=api("report"),{complete}=api("score");
const {interpret,topics,direction}=api("pairs");
const all=new Set();
for(const kind of Object.keys(samples)){
  test("all sections, language, repeatability and PDF "+kind,async()=>{
    const report=example(kind);
    assert.deepEqual(report,example(kind));
    assert.deepEqual(report.sections.map(s=>s.title),chapters.map((s,i)=>i===1?"Personlighetens 30 delområden":s));
    const words=report.portrait.join(" ").split(/\s+/).length;
    assert.ok(kind==="neutral"?words<250:words>=500&&words<=800);
    assert.equal(report.reportVersion,"persona-ipip-report-sv-2");
    const thematic=[4,5,6,8].flatMap(i=>report.sections[i].blocks);
    assert.equal(new Set(thematic.map(b=>b.title)).size,thematic.length);
    for(const block of thematic){
      assert.equal(block.bars.length,2);
      assert.equal(block.open,!block.bars.every(b=>direction(b.scale)));
    }
    const {groups,takeaways,hue,polygon}=api("visuals");
    assert.equal(new Set(report.overview.bars.map(b=>hue(b)[0])).size,5);
    assert.ok(groups(report).every(g=>g.items.length===6));
    assert.equal(takeaways(report).length,3);
    const points=polygon(report.overview.bars);
    points.forEach(([x,y],i)=>assert.ok(Math.abs(Math.hypot(x-100,y-100)-report.overview.bars[i].scale*.75)<.0001));
    assert.ok(report.sections[1].blocks.every(b=>b.body.length>160&&b.note.length>20));
    assert.ok(report.traits.every(t=>t.code!=="O6"&&direction(t.scale)));
    assert.equal(report.overview.bars.length,5);
    assert.equal(report.sections[1].blocks.length,30);
    assert.equal(new Set(report.sections[1].blocks.map(b=>b.title)).size,30);
    assert.equal(report.sections[8].blocks.length,kind==="neutral"?1:3);
    const content=JSON.stringify([report.sections,report.summary,report.portrait]);
    assert.doesNotMatch(content,/\bNaN\b|undefined|percentil|arketyp|horoskop|du tycks|du verkar|möjlig styrka|möjlig utmaning|summan ligger|fasett/i);
    assert.ok(!all.has(content));all.add(content);
    for(const section of report.sections){
      assert.ok(section.intro.length>30);
      for(const block of section.blocks){
        assert.ok(block.body.length>14);
        for(const bar of block.bars??[])assert.ok(bar.scale>=0&&bar.scale<=100);
      }
    }
    const file=await pdf(report),short=await pdf(report,true);
    assert.equal(short.getNumberOfPages(),1);
    assert.ok(file.getNumberOfPages()>=12);
    const buffer=Buffer.from(file.output("arraybuffer"));
    assert.equal(buffer.subarray(0,5).toString(),"%PDF-");
    if(process.env.PERSONA_EXPORT_SAMPLES==="1"){
      fs.mkdirSync(".private",{recursive:true});
      fs.writeFileSync(".private/"+kind+".pdf",buffer);
      fs.writeFileSync(".private/"+kind+"-kort.pdf",Buffer.from(short.output("arraybuffer")));
      fs.writeFileSync(".private/"+kind+".json",JSON.stringify(report,null,2));
    }
  });
}
test("Each polarity and flat profiles have distinct evidence",()=>{
  const answers=(a,b)=>questions.map(q=>{
    const v=q.facet==="A3"?a:q.facet==="A1"?b:3;
    return q.reverse?6-v:v;
  });
  const readings=new Set();
  for(const a of [1,5])for(const b of [1,5]){
    const p=complete(answers(a,b));
    readings.add(interpret(p,"support").text);
    const report=buildReport(answers(a,b));
    const top=report.sections[8].blocks[0];
    assert.deepEqual(top.bars.map(b=>b.name),[facetNames.A3,facetNames.A1]);
    assert.deepEqual(top.bars.map(b=>b.scale),[(a-1)*25,(b-1)*25]);
  }
  assert.equal(readings.size,4);
  assert.throws(()=>buildReport(Array(120).fill(null)));
  const mid=example("neutral");
  assert.match(mid.sections[2].blocks[0].body,/Ingen/);
  assert.match(mid.sections[3].blocks[0].body,/för lite stöd/);
});


test("All pairs require two clear directions and have four distinct combinations",()=>{
  const keys=new Set();
  for(const key of topics){
    const read=values=>interpret(complete(questions.map(q=>{
      const v=values[q.facet]??3;
      return q.reverse?6-v:v;
    })),key);
    const empty=read({}),[a,b]=empty.codes,seen=new Set();
    assert.ok(!empty.codes.includes("O6"));
    keys.add([a,b].sort().join("/"));
    for(const x of [1,5])for(const y of [1,5]){
      const item=read({[a]:x,[b]:y});
      seen.add(item.text);
      assert.ok(item.weight>=3);
      assert.equal(read({[a]:x}).text,empty.text);
      assert.equal(read({[b]:y}).text,empty.text);
      assert.doesNotMatch(item.text,/du verkar|du tycks/i);
    }
    assert.equal(seen.size,4);
  }
  assert.equal(keys.size,topics.length);
  assert.ok(keys.size>=25);
});
test("Close middle scores, one-sided extremes and full endpoints can be printed",async()=>{
  for(const v of [1,2,3,4,5]){
    const r=buildReport(questions.map(q=>q.reverse?6-v:v));
    assert.ok((await pdf(r)).getNumberOfPages()>10);
  }
  const r=buildReport(questions.map((q,i)=>{
    const value=i<30?(q.facet==="C6"?2:4):3;
    return q.reverse?6-value:value;
  }));
  assert.equal(r.traits.length,0);
  assert.ok(r.sections[8].blocks.every(b=>b.open));
  for (const axis of Object.keys(facetNames)) {
    const single=buildReport(questions.map(q=>q.facet!==axis?3:q.reverse?1:5));
    assert.equal(single.traits.length,axis==="O6"?0:1);
    assert.ok(single.sections[8].blocks.every(b=>b.open));
    assert.doesNotMatch(single.portrait.join(" "),/undefined|NaN/);
    await pdf(single);
  }
});
