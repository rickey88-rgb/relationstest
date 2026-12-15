/* eslint-disable @typescript-eslint/no-require-imports */
const test=require("node:test"),assert=require("node:assert/strict"),path=require("node:path");
const load=require("../../../app/autism-test/test/test-loader.cjs")();
const api=name=>load(path.resolve(__dirname,"../../../app/persona/_ipip",name+".ts"));
const {overview,previewFor}=api("overview");
const {complete,facetCodes}=api("score");
const {questions}=api("bank");

// Build complete, keyed answers for target raw scores between 4 and 20.
function profile(scores={}){
  return complete(questions.map((q,i)=>{
    const total=scores[q.facet]??12;
    const value=Math.floor(total/4)+(Math.floor(i/30)<total%4?1:0);
    return q.reverse?6-value:value;
  }));
}

test("the public insight follows the direction of both facets and respects the evidence threshold",()=>{
  const titles=new Set();
  for(const [a,b] of [["E3","C6"],["O4","C2"],["E1","E2"],["A3","A1"],["N1","N6"],["C4","C5"]]){
    for(const x of [9,15])for(const y of [9,15]){
      const p=profile({[a]:x,[b]:y});
      const {insight}=overview(p);
      assert.deepEqual(overview(p).insight,insight);
      assert.notEqual(overview(profile({[a]:x,[b]:14})).insight.title,insight.title);
      assert.ok(insight.text.length>=80);
      titles.add(insight.title);
    }
  }
  assert.equal(titles.size,24);
  assert.match(overview(profile({E3:16,C6:15})).insight.title,/Sist med ett beslut/);
  assert.match(overview(profile({E3:16,C6:8})).insight.title,/Hinner alla med/);
});

test("no invented contrast for a flat profile, a near midpoint or an isolated values facet",()=>{
  const mid=profile();
  for(const p of [profile({E1:14,E2:10}),profile({O6:20}),profile({O6:4})]){
    assert.deepEqual(overview(p).insight,overview(mid).insight);
    assert.deepEqual(previewFor(p),previewFor(mid));
  }
  for(const c of facetCodes.filter(c=>c!=="O6")){
    const a=overview(profile({[c]:9})).insight, b=overview(profile({[c]:15})).insight;
    assert.notEqual(a.title,b.title);
    for(const reading of [a,b]){
      assert.notEqual(reading.title,overview(mid).insight.title);
      assert.doesNotMatch(reading.text,/av 100|NaN|undefined/);
    }
  }
  const main=profile({C1:14,C2:14,C3:14,C4:14,C5:14,C6:14});
  assert.match(previewFor(main).text,/samvetsgrannhet/);
  assert.doesNotMatch(previewFor(main).text,/isär/);
});

test("the premium invitation uses real scale distances within a single dimension",()=>{
  const p=profile({E1:16,E2:8,E3:17,E4:15,E5:11,E6:17,N1:9,N6:15});
  const teaser=previewFor(p);
  assert.equal(teaser.accent,Math.round(p.dimensions.E.scale)+" poäng?");
  assert.match(teaser.text,/extraversion.*56 poäng isär/);
  assert.doesNotMatch(previewFor(profile({E1:20,E2:10})).text,/isär/);
  assert.doesNotMatch(previewFor(profile({O1:4,O6:20})).text,/isär/);
  assert.doesNotMatch(previewFor(profile({E1:20,C1:4})).text,/isär/);
  assert.match(previewFor(profile({N1:9,N6:15})).text,/38 poäng isär/);
  assert.match(previewFor(profile({C1:4,C6:20})).text,/100 poäng isär/);
});
