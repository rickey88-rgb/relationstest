/* eslint-disable @typescript-eslint/no-require-imports */
const test = require("node:test"), assert = require("node:assert/strict"), path = require("node:path");
const load = require("../../../app/autism-test/test/test-loader.cjs")();
const lib = name => load(path.resolve(__dirname, "../../../app/persona/_ipip/" + name + ".ts"));
const bank = require("./reference.json"), {questions, options} = lib("bank");
const {complete, score, entries, parse} = lib("score");
test("Johnson item identity, presentation, wording, direction and individual weight", () => {
  assert.deepEqual(options, bank.response_scale.options.map(o=>o.label));
  assert.deepEqual(questions.map(q=>q.id), bank.recommended_order);
  assert.equal(questions.filter(q=>q.reverse).length,55);
  assert.equal(questions.length,120);
  for (const [i,q] of questions.entries()) {
    const item = bank.items[i];
    assert.equal(q.id,"J120-"+String(i+1).padStart(3,"0"));
    const text = item.id === "J120-051" ? "Jag går sällan till överdrift med sådant jag tycker om." : item.draft_sv;
    assert.deepEqual(q,{id:item.id,text,facet:item.facet,reverse:item.reverse_scored});
    for(const answer of [1,2,3,4,5]){
      const a=Array(120).fill(3); a[i]=answer;
      const p=complete(a);
      assert.equal(p.facets[item.facet].raw,12+item.keying*(answer-3));
      assert.equal(p.dimensions[item.domain].raw,72+item.keying*(answer-3));
    }
  }
});
test("five dimensions and thirty facets, no aggregate, extrema and neutral",()=>{
  for(const k of [1,3,5]){
    const a=bank.items.map(i=>i.keying===1?k:6-k), p=complete(a);
    assert.deepEqual(p,score(entries(a).reverse()));
    assert.equal(Object.keys(p.dimensions).length,5);
    assert.equal(Object.keys(p.facets).length,30);
    assert.ok(!("total" in p));
    for(const d of bank.domains)assert.deepEqual(p.dimensions[d.code],{raw:24*k,scale:25*(k-1)});
    for(const f of bank.facets)assert.deepEqual(p.facets[f.code],{raw:4*k,scale:25*(k-1)});
  }
});
test("N2 example, omissions and strict input",()=>{
  const a=Array(120).fill(3);
  [4,3,2,5].forEach((v,i)=>{a[5+30*i]=v});
  assert.equal(complete(a).facets.N2.raw,10);
  a[95]=null;
  const result=score(entries(a));
  assert.deepEqual(result.missing,["J120-096"]);
  assert.deepEqual(result,score(entries(a).filter(e=>e.value!==null)));
  assert.equal(result.dimensions.N,null);
  assert.equal(result.facets.N2,null);
  assert.equal(result.facets.N1.raw,12);
  assert.equal(result.dimensions.E.raw,72);
  for(const value of [undefined,null,0,6,"3",false,2.1,NaN,Infinity,{}]){
    a[95]=value;assert.throws(()=>complete(a));
  }
  assert.throws(()=>score([{id:"J120-121",value:2}]));
  assert.throws(()=>score([entries(a)[1],entries(a)[1]]));
  assert.throws(()=>parse({answers:Array(120).fill(3)}));
});
