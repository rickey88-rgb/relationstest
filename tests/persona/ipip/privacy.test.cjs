/* eslint-disable @typescript-eslint/no-require-imports */
const test=require("node:test"),assert=require("node:assert/strict"),path=require("node:path");
const loader=require("../../../app/autism-test/test/test-loader.cjs");
const src=name=>path.resolve(__dirname,"../../../app",name+".ts");
test("Persona events use the consented counter without personal content",()=>{
  const {isProductMetricFor}=loader()(src("_analytics/firstParty"));
  const events=["free_result_view","persona_start_click","persona_more_click","persona_share_preview","persona_share_save","persona_share_native"];
  const sent=[];
  let consent="unknown";
  const {metric}=loader({
    "../../_analytics/analytics":{productStatisticsPreference:()=>consent},
    "../../_analytics/firstParty":{sendProductMetric:(...args)=>sent.push(args)},
  })(src("persona/_ipip/metrics"));
  for(const name of events){
    assert.ok(isProductMetricFor("persona_test",name));
    assert.ok(!isProductMetricFor("iq_test",name));
    metric(name);
  }
  assert.equal(sent.length,0);
  consent="granted";
  for(const name of events)metric(name);
  assert.deepEqual(sent,events.map(name=>["persona_test",name]));
  assert.ok(!isProductMetricFor("persona_test","answers"));
  assert.ok(!isProductMetricFor("persona_test","purchase"));
});
test("Draft keeps omissions, clears bad versions and expires",()=>{
  const store=new Map();
  global.localStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
  try{
    const {blank,advance,readDraft,saveDraft}=loader()(src("persona/_ipip/draft"));
    let draft=advance(blank(),null);
    for(let i=1;i<120;i++)draft=advance(draft,4);
    assert.ok(draft.review);assert.equal(draft.index,0);assert.ok(!draft.result);
    saveDraft(draft);assert.deepEqual(readDraft(),draft);
    const key=[...store.keys()][0];
    for(const override of [{version:"v61"},{expires:1},{index:120},{result:true},{answers:Array(120).fill("3")}]){
      saveDraft(draft);store.set(key,JSON.stringify({...JSON.parse(store.get(key)),...override}));
      assert.equal(readDraft(),null);assert.equal(store.size,0);
    }
    assert.ok(advance(draft,3).result);
  }finally{delete global.localStorage;}
});
test("Persona-only SQL constraint accepts the new aggregates and rejects cross-product reuse",async()=>{
  const {PGlite}=require("@electric-sql/pglite"),db=new PGlite(),fs=require("node:fs");
  try{
    await db.exec("create role anon; create role authenticated; create role service_role; create role rv_controlcenter_reader");
    for(const name of ["202611300004_controlcenter_first_party_counts","202611300005_controlcenter_traffic_and_funnel",
      "202612020001_controlcenter_aggregate_statistics","202612100001_controlcenter_npf_freemium",
      "202612100002_controlcenter_statistics_audit","202612140001_persona_ipip_metrics"]){
      await db.exec(fs.readFileSync(path.resolve(__dirname,"../../../supabase/migrations",name+".sql"),"utf8"));
    }
    await db.exec("set role rv_first_party_writer");
    const count=(product,event)=>db.query("select rv_first_party.record_product_metric($1,$2)",[product,event]);
    for(const event of ["persona_start_click","persona_more_click","free_result_view","persona_share_preview","persona_share_native","persona_share_save"]){
      await count("persona_test",event);
      await assert.rejects(()=>count("iq_test",event));
    }
    await count("adhd_test","free_result_view");
    await assert.rejects(()=>count("persona_test","answer"));
    await db.exec("reset role");
    assert.equal((await db.query("select count(*)::int as n from rv_first_party.product_day where product='persona_test'")).rows[0].n,6);
  }finally{await db.close();}
});
