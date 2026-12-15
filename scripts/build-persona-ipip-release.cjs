/* eslint-disable @typescript-eslint/no-require-imports */
// The deployed customer-tests v30 has independent pricing and analytics changes.
// Preserve it byte-for-byte outside the Persona branches. Never deploy from this script.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const {createHash}=require("node:crypto");
const {execFileSync}=require("node:child_process");
const root=path.resolve(__dirname,"..");
const folder="supabase/functions/customer-tests";
const original=path.join(root,".private/pre-edge",folder);
const out=path.join(root,".private/persona-release",folder);
const input=fs.readFileSync(path.join(original,"index.ts"),"utf8");
assert.equal(createHash("sha256").update(input).digest("hex"),
  "31e2536cd623f76a047198243a17e7e830433cbe2c25961fbfb9859f9cbace17","Re-review customer-tests before packaging a different release");
const lines=input.split("\n");
function edit(n,anchor,value) {
  const line=lines[n-1];
  assert.ok(line.includes(anchor),"Unexpected source at "+n);
  lines[n-1]=line.replace(anchor,()=>value);
}
edit(1,"import * as", 'import * as personaIpip from "./_generated/app/persona/_ipip/commerce.server.mjs";\nimport * as');
edit(1,"import * as personaIpip", 'import { sendReportDelivery } from "./_generated/app/_lib/testAccounts/reportDelivery.server.mjs";\nimport { parseReportTarget } from "./_generated/app/_lib/testAccounts/reportLink.mjs";\nimport * as personaIpip');
edit(208,"...(() => {",`...(model.product === "persona_test" && personaIpip.ipipEnabled() ? personaIpip.ipipCapabilities() : {}),
                        ...(() => {`);
for(const [line,arg] of [[254,"body.payload"],[8099,"input"]]){
  const anchor='if (product === "persona_test" && process.env.TEST_ACCOUNTS_PERSONA_V61_ONLY === "true" && !isV61)';
  edit(line,anchor,`const ipip = personaIpip.isIpip(product, ${arg}?.reportVersion);
    if (product === "persona_test" && (personaIpip.ipipEnabled() !== ipip || (process.env.TEST_ACCOUNTS_PERSONA_V61_ONLY === "true" && !isV61 && !ipip)))`);
}
edit(256,"if (isV61)",`if (ipip && body.expectedAmount !== personaIpip.ipipAmount) return respond(neutral, 409);
                if (ipip) personaIpip.prepareIpip(body.payload);
                else if (isV61)`);
edit(262,"price.unit_amount !== model.amount","price.unit_amount !== (ipip ? personaIpip.ipipAmount : model.amount)");
edit(7880,"const amount = rvNpf.","const amount = personaIpip.isIpip(binding.product, binding.report_version) ? personaIpip.ipipAmount : rvNpf.");
edit(8102,"const prepared = v61 ?", "const prepared = ipip ? personaIpip.prepareIpip(input) : v61 ?");
const unseal=lines[8111].trim().split("v61.openV61Purchase(")[1].split("); //")[0];
assert.ok(unseal.includes(".unseal)(ciphertext,") && unseal.endsWith("(row, id))"));
edit(8111,"if (v61)",`if (ipip) personaIpip.openIpip(${unseal}, row.question_version);
    if (v61)`);
edit(8160,"(0,_adapter_mjs__WEBPACK_IMPORTED_MODULE_4__.adapter)(row.product).amount",
  "personaIpip.isIpip(row.product, row.report_version) ? personaIpip.ipipAmount : (0,_adapter_mjs__WEBPACK_IMPORTED_MODULE_4__.adapter)(row.product).amount");
const read=lines[8464].trim();
assert.ok(read.startsWith("const data = ") && read.endsWith("(row, id, owner, purchase));"));
edit(8462,'if (row.product === "persona_test"',`if (personaIpip.isIpip(row.product, row.report_version)) {
        ${read}
        return { data, result: personaIpip.openIpip(data, row.question_version) };
    }
    if (row.product === "persona_test"`);
edit(8763,'if (product === "persona_test"',`if (personaIpip.isIpip(product, reportVersion)) return personaIpip.describeIpip(answers, questionVersion);
    if (product === "persona_test"`);
edit(9128,"}",`    if (personaIpip.isIpip(row.product, row.report_version)) await sendReportDelivery(email, row);
}`);
edit(222,"(body.email)", "(body.email, body.purchase)");
edit(9130,"(value)", "(value, purchase)");
edit(9135,"const digest",`const target = parseReportTarget(purchase);
    if (purchase !== undefined && !target) return;
    const digest`);
edit(9140,"and a.expires_at>now()",`and a.expires_at>now()
      and (\${target?.id??null}::uuid is null or (a.id=\${target?.id??null}::uuid and a.product=\${target?.product??null}))`);

execFileSync(process.execPath,[path.join(root,"scripts/build-customer-edge.cjs")],{cwd:root,stdio:"pipe"});
const copied=new Set();
function copy(rel){
  if(copied.has(rel))return;
  assert.match(rel,/^app\/(persona\/_ipip\/[a-z.]+|_lib\/testAccounts\/(consent|reportDelivery\.server|reportLink))\.mjs$/);
  const source=fs.readFileSync(path.join(root,folder,"_generated",rel),"utf8");
  const dest=path.join(out,"_generated",rel);
  fs.mkdirSync(path.dirname(dest),{recursive:true});
  fs.writeFileSync(dest,source);
  copied.add(rel);
  for(const [,name] of source.matchAll(/from "(\.[^"]+)"/g))copy(path.posix.join(path.posix.dirname(rel),name));
}
copy("app/persona/_ipip/commerce.server.mjs");
copy("app/_lib/testAccounts/reportDelivery.server.mjs");
fs.copyFileSync(path.join(root,"supabase/config.toml"),path.join(out,"../../config.toml"));
fs.copyFileSync(path.join(original,"deno.json"),path.join(out,"deno.json"));
fs.writeFileSync(path.join(out,"index.ts"),lines.join("\n"));
console.log("Prepared Persona extension for customer-tests v30 with",copied.size,"canonical modules.");
