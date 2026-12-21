/* eslint-disable @typescript-eslint/no-require-imports -- Local production-build smoke check, no external services. */
const assert=require('node:assert/strict');
const base='http://127.0.0.1:3011';
(async()=>{
 for(const path of ['/api/iq2','/iq-test/ny','/iq-test/ny/granskning','/iq-test/ny/analys','/iq-test/ny/kalibrering']){
  const response=await fetch(base+path);assert.equal(response.status,404,path);assert.match(response.headers.get('x-robots-tag')??'',/noindex/,path);
 }
 for(const [path,status] of [['/api/iq2/checkout',503],['/api/iq2/local-reset',404]]){
  const response=await fetch(base+path,{method:'POST',headers:{Origin:base,'Content-Type':'application/json'},body:JSON.stringify({consent:true})});assert.equal(response.status,status,path);
 }
 const legacy=await fetch(base+'/iq-test');assert.equal(legacy.status,200);const html=await legacy.text();assert(html.includes('40 frågor'));assert(html.includes('Gratis IQ-test på svenska'));assert(!html.includes('IQ 2.0 · Förhandsversion'));
 const og=await fetch(base+'/iq-test/og');assert.equal(og.status,200);assert.match(og.headers.get('content-type'),/^image\/png/);const bytes=Buffer.from(await og.arrayBuffer());assert.equal(bytes.readUInt32BE(16),1200);assert.equal(bytes.readUInt32BE(20),630);
 console.log('PASS: local production build keeps legacy IQ, blocks preview/review/API/reset, closes checkout, and renders 1200x630 OG. Launch, preview and storage flags disabled.');
})().catch(error=>{console.error('FAIL:',error instanceof assert.AssertionError?error.message:'local production request failed');process.exitCode=1;});
