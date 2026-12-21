/* eslint-disable @typescript-eslint/no-require-imports -- executable authorization regression. */
const assert = require("node:assert/strict");
const path = require("node:path");
const test = require("node:test");
const { NextRequest } = require("next/server");
const load = require("./test-loader.cjs");
const from = name => path.resolve(__dirname, "../../", name);
const { buildNpfPresentation, npfExamples, parseNpfAnswers } = load()(from("npf-profil/presentation.ts"));
const { createNpfPdf } = load()(from("npf-profil/pdf.ts"));
const origin = "http://127.0.0.1:3275";
const answers = [...Array(5).fill(4), ...Array(25).fill(0)];

function request(url, method = "GET", data, cookie, requestOrigin = origin) {
  const headers = { host: "127.0.0.1:3275", origin: requestOrigin };
  if (cookie) headers.cookie = cookie;
  return new NextRequest(origin + url, { method, headers, body: data === undefined ? undefined : JSON.stringify(data) });
}

test("all six examples are distinct, traceable to the original 30 answers, and have complete PDFs", () => {
  for (const product of ["adhd", "autism"]) {
    const source = load()(from(product + "-test/test/model.ts"));
    const examples = npfExamples(product);
    assert.equal(new Set(examples.map(({ report }) => report.profile)).size, 3);
    for (const { report } of examples) {
      const actual = source.calculate(report.items.map(item => item.value));
      assert.equal(report.index, actual.symptomIndex);
      assert.deepEqual(report.axes.map(axis => axis.value), Object.values(actual.scores));
      for (const entry of [...report.findings, ...report.strategies]) assert(entry.evidence.every(item => item.value >= 3 && report.items.includes(item)));
      const document = createNpfPdf(report);
      assert(document.getNumberOfPages() >= 14);
      assert(document.output().startsWith("%PDF-"));
      assert(document.internal.pages.some(page => page?.some(line => line.includes("(Prova)"))), "the strategy instructions are painted in the PDF");
    }
    const zero = buildNpfPresentation(product, Array(30).fill(0));
    assert.deepEqual(zero.findings, []);
    assert.deepEqual(zero.strategies, []);
    const high = buildNpfPresentation(product, Array(30).fill(4));
    assert.equal(high.index, 100);
    assert(high.axes.every(axis => axis.value === 100));
    assert.equal(high.strategies.length, 3);
    const contextOnly = buildNpfPresentation(product, [...Array(25).fill(0), ...Array(5).fill(4)]);
    assert.equal(contextOnly.index, 0);
    assert.equal(contextOnly.axes[5].value, 100);
  }
  assert.equal(parseNpfAnswers(Array(30)), null);
  const mask = npfExamples("autism")[1].report.lenses[0];
  assert.deepEqual(mask.ids, [1, 4, 6, 8, 28]);
  assert.equal(mask.evidence.filter(item => item.label === "Kompensationsstrategier").length, 1);
});

test("loopback checkout requires consent and produces the full report only after confirmation for that product", async () => {
  const route = load() (from("api/npf-local-checkout/[test]/route.ts"));
  const dev = load({ "../../../npf-profil/config": { ...load()(from("npf-profil/config.ts")), npfLocalReview: true } })(from("api/npf-local-checkout/[test]/route.ts"));
  const context = test => ({ params: Promise.resolve({ test }) });
  const a = "/api/npf-local-checkout/autism";
  assert.equal((await route.POST(request(a, "POST", { answers, consent: true }), context("autism"))).status, 404);
  assert.equal((await dev.POST(request(a, "POST", { answers, consent: true }, null, "https://example.invalid"), context("autism"))).status, 404);
  assert.equal((await dev.POST(request(a, "POST", { answers }, null), context("autism"))).status, 400);
  const started = await dev.POST(request(a, "POST", { answers, consent: true }), context("autism"));
  assert.equal(started.status, 200);
  assert.deepEqual(await started.json(), { prepared: true });
  const setCookie = started.headers.get("set-cookie");
  assert.match(setCookie, /HttpOnly/i);
  const cookie = setCookie.split(";")[0];
  assert.equal((await dev.GET(request(a, "GET", undefined, cookie), context("autism"))).status, 404);
  assert.equal((await dev.POST(request(a + "?confirm=1", "POST", undefined, cookie), context("autism"))).status, 303);
  const receipt = await dev.GET(request(a, "GET", undefined, cookie), context("autism"));
  assert.equal(receipt.status, 200);
  const { presentation } = await receipt.json();
  assert.equal(presentation.index, 20);
  assert.equal(presentation.axes[0].value, 100);
  assert.equal(presentation.product, "autism");
  assert.equal((await dev.GET(request("/api/npf-local-checkout/adhd", "GET", undefined, cookie), context("adhd"))).status, 404);
});

test("legacy local state and URL flags never authorize a report, while verified grants remain restorable", async () => {
  const route = load({
    "../../../_lib/autismRecovery.server": { AUTISM_RECOVERY_COOKIE: "rv_old_autism", verifyAutismBrowserUnlockToken: value => value === "verified" },
    "../../../_lib/npfLegacyPurchase.server": {
      readNpfLegacyGrant: (product, token) => product === "adhd" && token === "verified" ? { session: "confirmed", remaining: 100 } : null,
      verifyNpfLegacyPurchase: async (product, session) => product === "adhd" && session === "confirmed",
    },
  })(from("api/npf-legacy/[test]/route.ts"));
  const ctx = test => ({ params: Promise.resolve({ test }) });
  const url = "/api/npf-legacy/autism";
  const restoredFromSite = (route, input, cookie) => new NextRequest("https://www.relationsvarning.se" + route, { method: "POST", headers: { origin: "https://www.relationsvarning.se", ...(cookie ? { cookie } : {}) }, body: JSON.stringify(input) });
  assert.equal((await route.POST(restoredFromSite(url + "?paid=true", { answers, unlocked: true }), ctx("autism"))).status, 404);
  const legacy = await route.POST(restoredFromSite(url, { answers }, "rv_old_autism=verified"), ctx("autism"));
  assert.equal((await legacy.json()).presentation.product, "autism");
  const adhd = await route.POST(restoredFromSite("/api/npf-legacy/adhd", { answers, token: "verified" }), ctx("adhd"));
  assert.equal((await adhd.json()).presentation.product, "adhd");
  assert.match(adhd.headers.get("set-cookie"), /HttpOnly/i);
});

test("support issues and redeems bound historical Stripe purchases for both products", async () => {
  const { npfPrices } = load()(from("_content/npfPricing.ts"));
  let price = npfPrices.adhd_test.previous;
  let paymentLink = price.paymentLinkId, refund = false, dispute = false;
  const stripe = {
    checkout: { sessions: { retrieve: async id => ({ id, payment_link: paymentLink, payment_intent: "pi_test", livemode: true, mode: "payment", status: "complete", payment_status: "paid", currency: "sek", amount_total: price.amount }),
      listLineItems: async () => ({ has_more: false, data: [{ quantity: 1, price: { id: price.priceId, currency: "sek" }, amount_total: price.amount }] }) } },
    paymentIntents: { retrieve: async id => ({ id, livemode: true, status: "succeeded", currency: "sek", amount: price.amount, amount_received: price.amount,
      latest_charge: { livemode: true, paid: true, captured: true, amount: price.amount, currency: "sek", payment_intent: id, refunded: refund, amount_refunded: refund ? price.amount : 0 } }) },
    disputes: { list: async () => ({ data: dispute ? [{}] : [] }) },
  };
  const legacy = load({ "./testAccounts/payment.server": { stripeClient: () => stripe } })(from("_lib/npfLegacyPurchase.server.ts"));
  const route = load({ "../../../_lib/npfLegacyPurchase.server": legacy })(from("api/npf-legacy/[test]/route.ts"));
  const { verifyNpfLegacyPurchase, issueNpfLegacyGrant, readNpfLegacyGrant } = legacy;
  const priorKey = process.env.NPF_LEGACY_RECOVERY_SECRET;
  const priorAdmin = process.env.NPF_LEGACY_RECOVERY_ADMIN_SECRET;
  process.env.NPF_LEGACY_RECOVERY_SECRET = "npf-test-key-fixture-01234567890123456789";
  process.env.NPF_LEGACY_RECOVERY_ADMIN_SECRET = "npf-test-admin-fixture-01234567890123456789";
  const productionOrigin = "https://www.relationsvarning.se";
  const fromSite = (pathname, data, cookie) => new NextRequest(productionOrigin + pathname, {
    method: "POST",
    headers: { origin: productionOrigin, ...(cookie ? { cookie } : {}) },
    body: JSON.stringify(data),
  });
  try {
    for (const product of ["adhd", "autism"]) {
      const other = product === "adhd" ? "autism" : "adhd";
      const endpoint = "/api/npf-legacy/" + product;
      const context = test => ({ params: Promise.resolve({ test }) });
      const session = "cs_live_Fixture" + product;
      for (const edition of ["previous", "current"]) {
        price = npfPrices[product + "_test"][edition];
        paymentLink = price.paymentLinkId;
        const issue = fromSite(endpoint + "?issue=1", { session });
        assert.equal((await route.POST(issue, context(product))).status, 404);
        issue.headers.set("authorization", "Bearer " + process.env.NPF_LEGACY_RECOVERY_ADMIN_SECRET);
        const link = await route.POST(issue, context(product));
        assert.equal(link.status, 200);
        const [destination, token] = (await link.json()).path.split("#aterstall=");
        assert.equal(destination, `/${product}-test/test`);
        assert.equal((await route.POST(fromSite(`/api/npf-legacy/${other}`, { token, answers }), context(other))).status, 404);
        const redeemed = await route.POST(fromSite(endpoint, { token, answers }), context(product));
        assert.equal(redeemed.status, 200);
        assert.equal((await redeemed.json()).presentation.product, product);
        const cookie = redeemed.headers.get("set-cookie").split(";")[0];
        assert.equal((await route.POST(fromSite(endpoint, { answers }, cookie), context(product))).status, 200);
        refund = true;
        assert.equal((await route.POST(fromSite(endpoint, { answers }, cookie), context(product))).status, 404);
        refund = false;
      }
    }
    price = npfPrices.adhd_test.previous; paymentLink = price.paymentLinkId;
    assert.equal(await verifyNpfLegacyPurchase("adhd", "cs_live_Example"), true);
    assert.equal(await verifyNpfLegacyPurchase("autism", "cs_live_Example"), false);
    refund = true;
    assert.equal(await verifyNpfLegacyPurchase("adhd", "cs_live_Example"), false);
    refund = false; dispute = true;
    assert.equal(await verifyNpfLegacyPurchase("adhd", "cs_live_Example"), false);
    dispute = false; price = npfPrices.autism_test.current; paymentLink = price.paymentLinkId;
    assert.equal(await verifyNpfLegacyPurchase("autism", "cs_live_Example"), true);
    const token = issueNpfLegacyGrant("autism", "cs_live_Example");
    assert.equal(readNpfLegacyGrant("autism", token)?.session, "cs_live_Example");
    assert.equal(readNpfLegacyGrant("adhd", token), null);
    assert.equal(readNpfLegacyGrant("autism", token + "a"), null);
  } finally {
    if (priorKey === undefined) delete process.env.NPF_LEGACY_RECOVERY_SECRET;
    else process.env.NPF_LEGACY_RECOVERY_SECRET = priorKey;
    if (priorAdmin === undefined) delete process.env.NPF_LEGACY_RECOVERY_ADMIN_SECRET;
    else process.env.NPF_LEGACY_RECOVERY_ADMIN_SECRET = priorAdmin;
  }
});
