/* eslint-disable @typescript-eslint/no-require-imports */
const test=require("node:test"),assert=require("node:assert/strict"),path=require("node:path"),fs=require("node:fs");
const load=require("../../../app/autism-test/test/test-loader.cjs")();
const api=name=>load(path.resolve(__dirname,"../../../app/persona/_ipip",name+".ts"));
const {example}=api("example"),{pdf}=api("pdf"),{chapters}=api("settings");
const {questions,facetNames}=api("bank"),{buildReport}=api("report"),{complete}=api("score");
const {interpret}=api("pairs");
const all=new Set();
for(const kind of ["variation","kontrast","neutral"]){
  test("all sections, language, repeatability and PDF "+kind,async()=>{
    const report=example(kind);
    assert.deepEqual(report,example(kind));
    assert.deepEqual(report.sections.map(s=>s.title),chapters);
    assert.equal(report.overview.bars.length,5);
    assert.equal(report.sections[1].blocks.length,30);
    assert.equal(new Set(report.sections[1].blocks.map(b=>b.title)).size,30);
    assert.equal(report.sections[8].blocks.length,3);
    const content=JSON.stringify(report.sections);
    assert.doesNotMatch(content,/\bNaN\b|undefined|percentil|arketyp|horoskop/i);
    assert.ok(!all.has(content));all.add(content);
    for(const section of report.sections){
      assert.ok(section.intro.length>30);
      for(const block of section.blocks){
        assert.ok(block.body.length>14);
        for(const bar of block.bars??[])assert.ok(bar.scale>=0&&bar.scale<=100);
      }
    }
    const file=await pdf(report);
    assert.ok(file.getNumberOfPages()>=12);
    const buffer=Buffer.from(file.output("arraybuffer"));
    assert.equal(buffer.subarray(0,5).toString(),"%PDF-");
    if(process.env.PERSONA_EXPORT_SAMPLES==="1"){
      fs.mkdirSync(".private",{recursive:true});
      fs.writeFileSync(".private/"+kind+".pdf",buffer);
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
