/* eslint-disable @typescript-eslint/no-require-imports -- executable client-flow regression harness. */
const assert = require("node:assert/strict");
const path = require("node:path");
const createLoader = require("../../autism-test/test/test-loader.cjs");

const key = "relationsvarning_audhd_state_v1";
const answers = Array(48).fill(2), contextAnswers = Array(6).fill(2);
const completeState = unlocked => ({ reportVersion: "audhd-v1", answers, contextAnswers, questionIndex: 47, contextIndex: 5, unlocked, report: undefined });
const { buildAudhdPresentation } = createLoader()(path.join(__dirname, "../report-v2/presentation.ts"));
const restoredPayload = (answers, market = "sv") => ({ restored: true, answers, presentation: buildAudhdPresentation(answers.answers, answers.contextAnswers, market) });
const restored = restoredPayload({ reportVersion: "audhd-v1", answers, contextAnswers });

function environment({ query = "", recoveryUnlocked = false, secureRestore = null, stored = null, checkoutFailure = false, runEffects = true, market = "sv" } = {}) {
  const storageKey = market === "no" ? key + "_no" : key;
  const pathname = market === "no" ? "/no/audhd-test/test" : "/audhd-test/test";
  const data = new Map(stored ? [[storageKey, stored]] : []), slots = [], pending = [], requests = [];
  let cursor = 0, dirty = true, tree;
  const checkoutNavigations = [];
  const standardTracking = { paywallRef: () => {}, answer: () => {}, checkout: navigate => checkoutNavigations.push(navigate), restart: () => {}, analysisView: () => {}, resultView: () => {}, purchase: () => {} };
  global.localStorage = { getItem: item => data.get(item) ?? null, setItem: (item, value) => data.set(item, value), removeItem: item => data.delete(item) };
  global.window = Object.assign(new EventTarget(), { location: { href: `https://relationsvarning.se${pathname}${query}`, pathname, search: query, assign: url => { window.location.href = url; } }, history: { replaceState: (_state, _title, url) => { const next = new URL(url, "https://relationsvarning.se"); window.location.href = next.href; window.location.pathname = next.pathname; window.location.search = next.search; } } });
  global.fetch = async (url, options = {}) => {
    requests.push({ url, options });
    if (market === "no") {
      assert(url.endsWith("?market=no"));
      url = url.slice(0, -"?market=no".length);
    }
    if (url === "/api/audhd-checkout/restore") return secureRestore ? { ok: true, json: async () => secureRestore } : { ok: false, json: async () => ({ restored: false }) };
    if (url === "/api/audhd-recovery/restore") return { ok: false, json: async () => ({ restored: false }) };
    if (url === "/api/audhd-recovery/status") return { ok: true, json: async () => ({ unlocked: recoveryUnlocked }) };
    if (url === "/api/audhd-checkout/prepare") return checkoutFailure ? { ok: false, json: async () => ({}) } : { ok: true, json: async () => ({ attemptId: "5f2c9a20-8c14-4df9-88c6-5bb87197789a" }) };
    if (url === "/api/audhd-checkout/start") return checkoutFailure ? { ok: false, json: async () => ({}) } : { ok: true, json: async () => ({ checkoutUrl: "https://checkout.stripe.com/c/pay/cs_live_secure" }) };
    throw new Error(`Unexpected fetch: ${url}`);
  };
  const react = {
    useState: initial => { const index = cursor++; if (!slots[index]) slots[index] = { value: typeof initial === "function" ? initial() : initial }; return [slots[index].value, value => { const next = typeof value === "function" ? value(slots[index].value) : value; if (!Object.is(next, slots[index].value)) { slots[index].value = next; dirty = true; } }]; },
    useRef: initial => { const index = cursor++; if (!slots[index]) slots[index] = { current: initial }; return slots[index]; },
    useMemo: callback => { cursor += 1; return callback(); },
    useEffect: (callback, deps) => { const index = cursor++; const previous = slots[index]; if (!previous || !deps || deps.some((value, i) => !Object.is(value, previous.deps[i]))) { slots[index] = { deps, cleanup: previous?.cleanup }; pending.push(() => { slots[index].cleanup?.(); slots[index].cleanup = callback(); }); } },
  };
  const load = createLoader({ react, "../../_components/MarketProvider": { useMarket: () => market }, "next/dynamic": { default: () => function CustomerReport() { return null; } }, "../../_components/PaywallCheckoutCTA": { default: () => null }, "./customer.module.css": { default: {} }, "../audhd-test/customer/customer.module.css": { default: {} }, "../../_analytics/useTestAnalytics": { useTestAnalytics: () => standardTracking, useNpfResultMeasurement: () => ({ resultRef: () => {}, offerRef: () => {} }) } });
  const Page = load(path.join(__dirname, "page.tsx")).default;
  function renderOnce() { dirty = false; cursor = 0; tree = Page(); }
  async function flush() { for (let loops = 0; loops < 80; loops += 1) { if (dirty) renderOnce(); pending.splice(0).forEach(callback => callback()); for (let tick = 0; tick < 12; tick += 1) await Promise.resolve(); if (!dirty && !pending.length && loops > 1) return; } throw new Error("render loop"); }
  function nodes(node = tree) { if (!node || typeof node !== "object") return []; if (Array.isArray(node)) return node.flatMap(nodes); return [node, ...nodes(node.props?.children ?? null)]; }
  function text(node) { if (node == null || typeof node === "boolean") return ""; if (typeof node !== "object") return String(node); if (Array.isArray(node)) return node.map(text).join(""); return text(node.props?.children ?? null); }
  renderOnce();
  return { data, requests, get tree() { return tree; }, flush, nodes, text, async completeCheckout() { for (let i = 0; i < 10 && !checkoutNavigations.length; i += 1) await Promise.resolve(); const navigate = checkoutNavigations.shift(); assert(navigate, "checkout navigation callback"); navigate(); }, runEffects };
}

const complete = JSON.stringify(completeState(false));
const isReportView = test => test.nodes().some(node => node.type?.name === "CustomerReport");

(async () => {
  async function ready(options) { const test = environment(options); if (test.runEffects) await test.flush(); return test; }

  // Exercise the actual page, including the question-48/context boundary.
  // Keep the section introduction separate from the accessible question label.
  const model = createLoader()(path.join(__dirname, "model.ts"));
  const originalSetTimeout = global.setTimeout, originalClearTimeout = global.clearTimeout;
  const timers = new Map(); let timerId = 0;
  global.setTimeout = callback => { timers.set(++timerId, callback); return timerId; };
  global.clearTimeout = id => timers.delete(id);
  try {
    const flow = await ready();
    const heading = () => flow.nodes().find(node => node.props?.id === "question");
    const options = () => flow.nodes().filter(node => node.type === "button" && Object.hasOwn(node.props, "aria-pressed"));
    async function click(node) {
      assert(node && !node.props.disabled);
      node.props.onClick(); await flow.flush();
      const callbacks = [...timers.values()]; timers.clear(); callbacks.forEach(callback => callback());
      await flow.flush();
    }
    for (const question of model.questions) {
      assert.equal(flow.text(heading()), question.text);
      assert.deepEqual(options().map(flow.text), model.answerLabels);
      await click(options()[2]);
    }
    const expectedContext = [3, 2, 1, 4, 0, 3];
    for (const [index, question] of model.contextQuestions.entries()) {
      assert.equal(flow.text(heading()), question.text, `context ${question.id} must display its prompt`);
      const group = flow.nodes().find(node => node.props?.role === "group");
      assert.equal(group.props["aria-labelledby"], heading().props.id);
      assert.deepEqual(options().map(flow.text), [...question.options]);
      assert.equal(flow.text(flow.tree).includes("Några sista frågor hjälper oss"), index === 0);
      if (index === 1) {
        await click(flow.nodes().find(node => node.type === "button" && flow.text(node) === "Tillbaka"));
        assert.equal(flow.text(heading()), model.contextQuestions[0].text);
        assert.equal(options()[3].props["aria-pressed"], true, "back preserves the childhood answer");
        await click(options()[3]);
      }
      await click(options()[expectedContext[index]]);
    }
    // Finish the analysis timers, then inspect the unchanged checkout payload.
    const callbacks = [...timers.values()]; timers.clear(); callbacks.forEach(callback => callback());
    await flow.flush();
    const saved = JSON.parse(flow.data.get(key));
    assert.deepEqual(saved.answers, answers);
    assert.deepEqual(saved.contextAnswers, expectedContext);
    assert.equal(Object.hasOwn(saved, "report"), false, "local storage never contains a premium report");
    const publicSummary = flow.nodes().find(node => node.type?.name === "AudhdFreeResult").props.report;
    assert.deepEqual(Object.keys(publicSummary).sort(), ["observation", "title"]);
    assert.equal(saved.freeResultEdition, "preview-v1");
    flow.nodes().find(node => node.type?.name === "AudhdPremiumOffer").props.checkout();
    await flow.completeCheckout();
    const payload = JSON.parse(flow.requests.find(request => request.url === "/api/audhd-checkout/prepare").options.body);
    assert.deepEqual(payload, { reportVersion: "audhd-v1", answers, contextAnswers: expectedContext });
    const restoredFromHistory = Object.assign(new Event("pageshow"), { persisted: true });
    window.dispatchEvent(restoredFromHistory);
    await flow.flush();
    assert.equal(flow.nodes().find(node => node.type?.name === "AudhdPremiumOffer").props.pending, false);
    flow.nodes().find(node => node.type?.name === "AudhdPremiumOffer").props.checkout();
    await flow.completeCheckout();
    assert.equal(flow.requests.filter(request => request.url === "/api/audhd-checkout/prepare").length, 2);
  } finally {
    global.setTimeout = originalSetTimeout; global.clearTimeout = originalClearTimeout;
  }

  let test = await ready({ secureRestore: restored });
  assert(isReportView(test));
  assert.equal(test.nodes().some(node => node.type?.name === "AudhdPremiumOffer"), false);
  assert.equal(JSON.parse(test.data.get(key)).unlocked, false, "local cache is never an entitlement");

  const previousAnswers = { reportVersion: "audhd-v1", answers: Array(48).fill(4), contextAnswers: [4,4,4,4,4,0] };
  for (const [market, storageKey, development, profile] of [
    ["sv", key, "Uppgifter om utvecklingsmönstret är osäkra", "Mycket framträdande kombinationsmönster"],
    ["no", key + "_no", "Opplysninger om utviklingsmønsteret er usikre", "Svært fremtredende kombinasjon av trekk"],
  ]) {
    test = await ready({ market, secureRestore: restoredPayload(previousAnswers, market) });
    const restoredReport = test.nodes().find(node => node.type?.name === "CustomerReport")?.props.report;
    assert.equal(restoredReport.development.title, development);
    assert.equal(restoredReport.profile, profile);
    assert.deepEqual(JSON.parse(test.data.get(storageKey)).contextAnswers, previousAnswers.contextAnswers);
  }

  test = await ready({ query: "?paid=true", stored: JSON.stringify(completeState(true)) });
  assert(test.text(test.tree).includes("Betala inte igen"));
  assert(test.nodes().some(node => node.type?.name === "AudhdFreeResult"));
  assert(!test.nodes().some(node => node.type?.name === "AudhdPremiumOffer"));
  assert.equal(window.location.search, "");
  assert.equal(isReportView(test), false);

  test = await ready({ query: "?checkout=cancelled", stored: complete });
  assert(test.text(test.tree).includes("Betalningen avbröts"));
  assert(test.nodes().some(node => node.type?.name === "AudhdPremiumOffer"));
  assert.equal(window.location.search, "");

  for (const market of ["sv", "no"]) {
    test = await ready({ market, stored: complete });
    assert.deepEqual(Object.keys(test.nodes().find(node => node.type?.name === "AudhdFreeResult").props.report).sort(), ["indicator", "summary"]);
    test = await ready({ market, stored: JSON.stringify({ ...completeState(false), freeResultEdition: "preview-v1" }) });
    assert.deepEqual(Object.keys(test.nodes().find(node => node.type?.name === "AudhdFreeResult").props.report).sort(), ["observation", "title"]);
  }

  test = await ready({ stored: complete });
  const cta = test.nodes().find(node => node.type?.name === "AudhdPremiumOffer");
  assert(cta);
  cta.props.checkout(); cta.props.checkout();
  await test.completeCheckout();
  const prepare = test.requests.find(request => request.url === "/api/audhd-checkout/prepare");
  const start = test.requests.find(request => request.url === "/api/audhd-checkout/start");
  assert(prepare && start);
  const posted = JSON.parse(prepare.options.body);
  assert.deepEqual(posted.answers, answers); assert.deepEqual(posted.contextAnswers, contextAnswers); assert.equal(posted.reportVersion, "audhd-v1");
  assert.equal(JSON.parse(start.options.body).attemptId, "5f2c9a20-8c14-4df9-88c6-5bb87197789a");
  assert.equal(window.location.href, "https://checkout.stripe.com/c/pay/cs_live_secure");
  assert.equal(test.requests.filter(request => request.url === "/api/audhd-checkout/prepare").length, 1, "double click makes one checkout attempt");

  test = await ready({ stored: complete, checkoutFailure: true });
  test.nodes().find(node => node.type?.name === "AudhdPremiumOffer").props.checkout();
  await test.flush();
  assert(test.nodes().find(node => node.type?.name === "AudhdPremiumOffer").props.unavailable);

  test = await ready({ recoveryUnlocked: true });
  assert(test.text(test.tree).includes("Ditt betalda resultat har inte ersatts"), "cleared local storage in another browser context does not become a new blank paid test");
  assert.equal(test.nodes().some(node => node.type?.name === "AudhdPremiumOffer"), false);

  console.log("PASS: AuDHD client checkout uses prepare/start, restores only server-verified answers, and ignores local or query-string payment bypasses.");
})().catch(error => { console.error(error); process.exitCode = 1; });
