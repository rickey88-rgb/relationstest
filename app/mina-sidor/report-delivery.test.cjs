/* eslint-disable @typescript-eslint/no-require-imports -- synthetic purchases and Auth. */
const assert = require("node:assert/strict");
const path = require("node:path");
const { harness } = require("./payment-return.test.cjs");
const createLoader = require("../autism-test/test/test-loader.cjs");
const { reportLink, readReportLink } = createLoader()(path.join(__dirname, "../_lib/testAccounts/reportLink.ts"));

const link = target => new URL(reportLink(target)).hash;
const account = id => ({ user: { id, email: id + "@example.invalid" }, access_token: "synthetic" });
const purchase = (digit, product) => ({ id: digit + "1111111-1111-4111-8111-111111111111", product });
const old = purchase("2", "psychological_abuse_test");
const earlierPersona = purchase("3", "persona_test");
const current = purchase("4", "persona_test");
const other = purchase("5", "persona_test");
const prior = [old, earlierPersona];
const reads = h => h.calls.filter(c => ["guest", "open"].includes(c.body.action)).map(c => c.body);
function entries({ id, product, action }, owner) {
  const record = [old, earlierPersona, current, other].find(row => row.id === id && row.product === product);
  if (!record || record === other || (action === "open" && owner !== "buyer")) throw new Error("Unavailable");
  return { product, title: "Testkvitto " + id[0], result: {}, answers: [], expiresAt: "2030-01-01" };
}
async function check(options, verify) {
  const h = harness("adhd_test", { previousPurchases: prior, purchaseEntries: entries, ...options });
  try { h.render(); await verify(h, await h.settle()); }
  finally { h.cleanup(); }
}
(async () => {
  assert.deepEqual(readReportLink(link(current)), current);
  assert.equal(readReportLink(link(current) + "&id=" + other.id), null);
  await check({ hash: "" }, (h, html) => {
    assert(!html.includes("data-paid-analysis"));
    assert.deepEqual(reads(h), [], "old generic email never opens the remembered browser purchase");
  });
  for (const target of [current, earlierPersona])
    for (const owner of [null, account("buyer")])
      await check({ hash: link(target), initialSession: owner }, (h, html) => {
        assert(html.includes("Testkvitto " + target.id[0]));
        assert.deepEqual(reads(h), [{ action: owner ? "open" : "guest", ...target }]);
      });
  await check({ hash: link(current), initialSession: account("other") }, (h, html) => {
    assert(html.includes("Testkvitto 4"), "the matching independent guest proof works alongside a different login");
    assert.deepEqual(reads(h), [{ action: "open", ...current }, { action: "guest", ...current }]);
  });
  for (const target of [other, { ...current, product: old.product }])
    await check({ hash: link(target), initialSession: account("buyer"), recoveryEnabled: true }, async (h, html) => {
      assert(!html.includes("data-paid-analysis"));
      assert.deepEqual(reads(h), [{ action: "open", ...target }, { action: "guest", ...target }]);
      await h.requestRecovery();
      assert.deepEqual(h.calls.find(c => c.body.action === "recovery-request").body.purchase, target);
    });
  await check({ hash: "", initialSession: account("buyer") }, async h => {
    h.returnHash(link(current));
    assert((await h.settle()).includes("Testkvitto 4"));
    h.returnHash(link(earlierPersona), "pageshow");
    assert((await h.settle()).includes("Testkvitto 3"));
    assert.deepEqual(reads(h), [{ action: "open", ...current }, { action: "open", ...earlierPersona }]);
  });
  let release;
  const late = new Promise(resolve => { release = resolve; });
  await check({ hash: link(current), initialSession: account("buyer"), failGuest: true,
    purchaseEntries: async (target, owner) => {
      if (target.id === current.id && owner === "buyer") await late;
      return entries(target, owner);
    },
  }, async h => {
    h.returnHash(link(earlierPersona));
    await h.settle();
    release();
    const html = await h.settle();
    assert(html.includes("Testkvitto 3") && !html.includes("Testkvitto 4"));
  });
  console.log("PASS exact delivery in guest and account modes, same/different products, wrong account/product, generic legacy mail and late responses");
})().catch(error => { console.error(error); process.exitCode = 1; });
