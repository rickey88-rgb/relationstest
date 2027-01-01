/* eslint-disable @typescript-eslint/no-require-imports -- Checks the production build and the actual report vocabulary. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const load = require("../app/autism-test/test/test-loader.cjs")();
const root = path.resolve(__dirname, "..");
const site = "https://www.relationsvarning.se";
const { factors, dimensionLinks } = load(path.join(root, "content/persona-big-five-factors.ts"));
const { bigFiveGuide, bigFiveSubguides, personaMethodGuide } = load(path.join(root, "content/persona-big-five-guides.ts"));
const { questions } = load(path.join(root, "app/persona/_ipip/bank.ts"));
const { buildReport } = load(path.join(root, "app/persona/_ipip/report.ts"));
const modelGuides = [bigFiveGuide, ...bigFiveSubguides, personaMethodGuide];
const newGuides = Object.values(load(path.join(root, "content/persona-exploration-guides.ts")));
const quizzes = Object.values(load(path.join(root, "content/persona-quick-tests.ts")));
const guides = [...modelGuides, ...newGuides];
const htmlFor = (route) => fs.readFileSync(path.join(root, ".next/server/app", `${route.slice(1)}.html`), "utf8");
const hrefs = (html) => [...html.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map(match => match[1]);
const body = html => html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
const schemas = html => [...html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap(match => JSON.parse(match[1]));

test("All 30 public facet names agree with the current report", () => {
  const report = buildReport(questions.map(() => 3));
  const labels = new Map(report.sections[1].blocks.map(block => [block.bars[0].code, block.title]));
  assert.equal(labels.size, 30);
  assert.equal(factors.length, 5);
  const seen = new Set();
  for (const factor of factors) {
    assert.equal(factor.facets.length, 6);
    for (const facet of factor.facets) {
      assert.equal(labels.get(facet.code), facet.name);
      seen.add(facet.code);
    }
  }
  assert.equal(seen.size, 30);
});

test("Persona landing preserves free-result and premium-price messaging and links all guides", () => {
  const html = htmlFor("/persona"), visible = body(html);
  assert.equal([...visible.matchAll(/<h1\b/g)].length, 1);
  assert.match(visible, /<h1[^>]*>Personlighetstest<br\/?><em>med Big Five\.<\/em><\/h1>/);
  assert.match(visible, /Kostnadsfritt grundresultat/);
  assert.match(visible, /79 kr/);
  assert.match(html, /<link[^>]+rel="canonical"[^>]+href="https:\/\/www\.relationsvarning\.se\/persona"/);
  assert.ok(hrefs(visible).includes("/persona/test"));
  for (const guide of [...modelGuides, ...quizzes]) assert.ok(hrefs(visible).includes(guide.route), guide.route);
  assert.ok(schemas(html).some(x => x["@type"] === "WebPage" && x.url === site + "/persona"));
});

for (const guide of guides) {
  test(`${guide.route}: unique indexable server-rendered article, schema and links`, () => {
    const html = htmlFor(guide.route), visible = body(html);
    assert.equal([...visible.matchAll(/<h1\b/g)].length, 1);
    assert.ok(visible.includes(guide.h1));
    assert.ok(html.includes(`<title>${guide.title}</title>`));
    assert.ok(html.includes(`name="description" content="${guide.description}"`));
    const canonicals = [...html.matchAll(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/g)];
    assert.deepEqual(canonicals.map(m => m[1]), [site + guide.route]);
    assert.match(html, /<meta name="robots" content="index, follow"/);
    assert.doesNotMatch(html, /<meta[^>]+(?:name="robots"|name="googlebot")[^>]+noindex/);
    const article = schemas(html).find(x => x["@type"] === "Article");
    assert.equal(article?.mainEntityOfPage?.["@id"], site + guide.route);
    assert.equal(article?.inLanguage, "sv-SE");
    const crumbs = schemas(html).find(x => x["@type"] === "BreadcrumbList");
    assert.equal(crumbs?.itemListElement.at(-1).item, site + guide.route);
    assert.ok(visible.includes('aria-label="Brödsmulor"'));
    const links = hrefs(visible);
    assert.ok(links.includes("/persona"));
    for (const source of guide.sources) assert.ok(links.includes(source.href), `missing source ${source.href}`);
    for (const link of guide.related) assert.ok(links.includes(link.href), `missing related link ${link.href}`);
    if (guide.route.startsWith("/big-five/")) assert.ok(links.includes("/big-five"));
    if (guide.route === "/big-five") for (const link of dimensionLinks) assert.ok(links.includes(link.href));
  });
}

test("New guides and quick tests are reachable through visible links from the cluster", () => {
  const visited = new Set(["/persona", "/big-five"]);
  const pages = [...guides, ...quizzes];
  for (const route of visited) {
    const links = hrefs(body(htmlFor(route)));
    for (const page of pages) if (links.includes(page.route)) visited.add(page.route);
  }
  for (const page of pages) assert.ok(visited.has(page.route), page.route);
  for (const field of ["title", "description", "h1"]) assert.equal(new Set(pages.map(page => page[field])).size, pages.length);
  for (const quiz of quizzes) {
    const html = htmlFor(quiz.route), visible = body(html), links = hrefs(visible);
    assert.equal([...visible.matchAll(/<h1\b/g)].length, 1);
    assert.ok(visible.includes(quiz.h1));
    assert.ok(html.includes(`<title>${quiz.title}</title>`));
    assert.ok(html.includes(`name="description" content="${quiz.description}"`));
    assert.ok(html.includes(`rel="canonical" href="${site + quiz.route}"`));
    assert.match(html, /<meta name="robots" content="index, follow"/);
    assert.match(visible, /inte ett validerat psykometriskt instrument/);
    assert.ok(links.includes("/persona"));
    for (const link of quiz.related) assert.ok(links.includes(link.href));
  }
  for (const route of ["/sund-relation", "/brak-i-relation"]) assert.ok(hrefs(body(htmlFor(route))).includes("/persona"));
});

test("Public cluster is in the sitemap; private and earlier Persona routes stay excluded", () => {
  const sitemap = fs.readFileSync(path.join(root, "public/sitemap-0.xml"), "utf8");
  const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
  for (const route of ["/persona", ...[...guides, ...quizzes].map(guide => guide.route)]) assert.equal(urls.filter(url => url === site + route).length, 1, route);
  assert.ok(!urls.some(url => /^https:\/\/www\.relationsvarning\.se\/persona(?:-v[\d.]+)?\//.test(url)));
  assert.ok(!urls.some(url => /^https:\/\/www\.relationsvarning\.se\/mina-sidor(?:\/|$)/.test(url)));
  assert.equal(new Set(guides.map(guide => guide.title)).size, guides.length);
  assert.equal(new Set(guides.map(guide => guide.description)).size, guides.length);
});
