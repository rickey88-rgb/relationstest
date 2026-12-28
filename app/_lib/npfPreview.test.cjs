/* eslint-disable @typescript-eslint/no-require-imports -- executable preview regression. */
const assert = require("node:assert/strict");
const test = require("node:test");
const path = require("node:path");
const fs = require("node:fs");
const load = require("../autism-test/test/test-loader.cjs")();
const { npfPreview, freeResultEdition } = load(path.join(__dirname, "npfPreview.ts"));

const scenarios = [
  ["adhd", "sv", 30, [0, 3], ["aldrig", "sällan", "ibland", "ofta", "mycket ofta"]],
  ["autism", "sv", 30, [15, 19], ["aldrig", "sällan", "ibland", "ofta", "mycket ofta"]],
  ["audhd", "sv", 48, [2, 21], ["aldrig", "sällan", "ibland", "ofta", "nästan alltid"]],
  ["audhd", "no", 48, [2, 21], ["aldri", "sjelden", "av og til", "ofte", "nesten alltid"]],
];

for (const [product, market, size, [first, second], labels] of scenarios) {
  test(`${product}/${market}: reports only actual answers from the same two questions`, () => {
    for (let value = 0; value < 5; value++) {
      const answers = Array(size).fill(0);
      answers[first] = value;
      answers[second] = value;
      const preview = npfPreview(product, answers, market);
      assert.deepEqual(Object.keys(preview), ["title", "observation"]);
      assert.equal(preview.observation.split(labels[value]).length, 3);
      assert.doesNotMatch(preview.observation, /\b(index|diagnos|diagnose|svagt mönster|starkt mönster|svakt mønster|sterkt mønster)\b/i);
      const elsewhereHigh = answers.map((item, index) => index === first || index === second ? item : 4);
      assert.deepEqual(npfPreview(product, elsewhereHigh, market), preview);
      assert.throws(() => npfPreview(product, answers.map((item, index) => index === first ? -1 : item), market));
    }
  });
}

test("started legacy attempts preserve the originally promised free summary on reload", () => {
  assert.equal(freeResultEdition(null, []), "preview-v1");
  assert.equal(freeResultEdition("{}", [-1, -1]), "preview-v1");
  assert.equal(freeResultEdition("{}", [0, -1]), "legacy");
  assert.equal(freeResultEdition('{"freeResultEdition":"legacy"}', [0, 4]), "legacy");
  assert.equal(freeResultEdition('{"freeResultEdition":"preview-v1"}', [0, 4]), "preview-v1");
});

test("new result views render the preview before the unchanged premium checkout; old summaries require legacy edition", () => {
  const read = relative => fs.readFileSync(path.resolve(__dirname, relative), "utf8");
  const shared = read("../npf-profil/NpfTest.tsx");
  const audhd = read("../audhd-test/test/page.tsx");
  const result = read("../audhd-test/customer/AudhdResult.tsx");
  assert.match(shared, /edition === "legacy" \? <NpfFreeSummary[\s\S]*?: <NpfPreviewCard/);
  assert.match(audhd, /edition === "legacy" \? audhdFreeSummary\(answers, market\) : npfPreview\("audhd", answers, market\)/);
  assert.match(result, /if \("observation" in report\) return <NpfPreviewCard/);
  assert.match(shared, /freeResultEdition: edition/);
  assert.match(audhd, /freeResultEdition: edition/);
  assert.match(shared, /<NpfPreviewCard[\s\S]*?<NpfProfileOffer/);
  assert.match(audhd, /<AudhdFreeResult[\s\S]*?<AudhdPremiumOffer/);
  const sharedOffer = read("../npf-profil/customer.tsx").split("export function NpfProfileOffer")[1];
  const audhdOffer = result.split("export function AudhdPremiumOffer")[1];
  for (const offer of [sharedOffer, audhdOffer]) {
    assert(offer.indexOf("<PaywallCheckoutCTA") < offer.indexOf("<figure>"), "purchase button comes before the sample images");
    assert.match(offer, /Övergripande svarsmönster/);
  }
});
