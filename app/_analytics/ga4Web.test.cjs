/* eslint-disable @typescript-eslint/no-require-imports -- executable consent regression guard. */
const assert = require("node:assert/strict");
const path = require("node:path");
const load = require("../autism-test/test/test-loader.cjs");

process.env.NEXT_PUBLIC_RV_FIRST_PARTY_ANALYTICS = "1";
const storage = new Map([
  ["rv_ga4-neutral-v2", "granted"],
  ["rv_internal_analytics_consent_v4", "granted"],
]);
global.localStorage = { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value) };
const scripts = [];
global.document = {
  cookie: "",
  referrer: "https://www.google.se/search?q=synthetic-private-value",
  visibilityState: "visible",
  createElement: () => ({}),
  head: { appendChild: script => scripts.push(script) },
};
const base = "https://www.relationsvarning.se";
const navigation = new EventTarget();
navigation.currentEntry = { url: base + "/" };
global.window = { navigation, location: new URL(base) };

const web = load()(path.join(__dirname, "ga4Web.ts"));
const disabled = "ga-disable-G-XWVSHHNY7G";
const views = () => window.dataLayer?.map(args => [...args]).filter(args => args[0] === "event") ?? [];
const navigate = (route, rendered = true) => {
  const url = new URL(route, base);
  const event = new Event("navigate");
  event.destination = { url: url.href, sameDocument: true };
  navigation.dispatchEvent(event);
  if (!web.ga4WebPage(url)) assert.equal(window[disabled], true, "disables before committing the unsafe URL");
  window.location = url;
  navigation.currentEntry.url = url.href;
  navigation.dispatchEvent(new Event("currententrychange"));
  if (rendered) web.syncGa4Web(url.pathname);
};

assert.equal(web.ga4WebChoice(), "unknown", "a server-side opt-in cannot be reused");
web.syncGa4Web("/");
assert.equal(scripts.length, 0);
web.setGa4WebChoice(false);
web.syncGa4Web("/");
assert.equal(scripts.length, 0);
storage.delete("rv_ga4-web-v2");
storage.set("rv_ga4-web-v1", "granted");
storage.set("rv_ga4-neutral-v2", "denied");
assert.equal(web.ga4WebChoice(), "denied", "withdrawal applies immediately in the current document");
web.setGa4WebChoice(true);
storage.delete("rv_ga4-web-v2");
assert.equal(web.ga4WebChoice(), "unknown", "a previous client opt-in needs renewal for IQ");
web.syncGa4Web("/");
web.syncGa4Web("/");
assert.equal(scripts.length, 1);
assert.equal(new URL(scripts[0].src).searchParams.get("id"), "G-XWVSHHNY7G");
assert.equal(scripts[0].referrerPolicy, "no-referrer");
assert.equal(views().length, 1);
assert.equal(views()[0][2].page_referrer, "https://www.google.se/");
assert.equal(window.dataLayer[0][2].ad_storage, "denied");
assert.deepEqual(window.dataLayer[1][2], { analytics_storage: "granted" });

navigate("/bocker");
navigate("/du-tanker-sonder-dig-sjalv");
assert.equal(views().length, 3);
assert.equal(views()[2][2].page_referrer, base + "/bocker");
navigate("/du-tanker-sonder-dig-sjalv/tack?session_id=synthetic-checkout");
navigate("/audhd-test");
navigate("/bocker?utm_source=google&utm_medium=cpc&gclid=synthetic-id");
navigate("/bocker#synthetic-secret");
navigate("/bocker?utm_source=someone%40example.invalid&utm_medium=email");
assert.equal(views().length, 3);
navigate("/bocker?utm_source=newsletter&utm_medium=email&utm_campaign=books");
assert.equal(views().length, 4);
assert.match(views()[3][2].page_location, /utm_campaign=books$/);
assert(!JSON.stringify(views()).includes("synthetic"));
assert.equal(web.ga4WebReferrer(base + "/mina-sidor/analyser/synthetic-id"), base + "/");
assert.equal(web.ga4WebReferrer("https://private.example.invalid/member"), base + "/");

navigate("/iq-test/test");
assert.equal(window[disabled], true);
web.recordGa4IqStage("test_start");
assert.equal(views().length, 4, "older consent still covers general traffic only");
web.setGa4WebChoice(true);
web.syncGa4Web("/iq-test/test");
for (const stage of ["test_start", "test_complete", "paywall_view", "begin_checkout"]) {
  web.recordGa4IqStage(stage);
  web.recordGa4IqStage(stage);
}
assert.deepEqual(views().slice(4).map(args => args[1]), [
  "page_view", "test_start", "test_complete", "paywall_view", "begin_checkout",
]);
assert.deepEqual(views().slice(5).map(args => args[2].test_id), Array(4).fill("iq_test"));
assert.deepEqual(Object.keys(views()[5][2]).sort(), ["page_location", "page_title", "send_to", "test_id"]);
assert.deepEqual(views()[8][2].items, [{ item_id: "iq_test", item_name: "IQ-test" }]);
web.resetGa4IqStages();
navigate("/iq-test/test?session_id=synthetic-secret");
web.recordGa4IqStage("test_start");
navigate("/no/audhd-test/test");
web.recordGa4IqStage("test_start");
assert.equal(views().length, 9);

document.cookie = "rv_ga4_ga=synthetic";
web.setGa4WebChoice(false);
assert.match(document.cookie, /rv_ga4_ga=; Max-Age=0/);
navigate("/grona-flaggor-relation");
assert.equal(window[disabled], true);
assert.equal(views().length, 9);
