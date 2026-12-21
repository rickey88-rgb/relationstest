/* eslint-disable @typescript-eslint/no-require-imports -- repository Node test loader. */
const assert = require("node:assert/strict");
const path = require("node:path");
const test = require("node:test");
const load = require("../../autism-test/test/test-loader.cjs")();
const from = name => load(path.join(__dirname, name + ".ts"));
const { buildAudhdPresentation } = from("presentation");
const { audhdExamples, examplePresentation } = from("examples");
const { signatureGeometry, signatureSvg } = from("../../_components/npf-report/signature");
const { createAudhdPdf } = from("pdf");
const { neuroMap, dimensionScale, doubleProfile, interactionMap, impactSummary, evidenceFigure } = from("figures");
const { questions, calculateReport } = from("../test/model");
const context = [3, 2, 1, 0, 0, 0];

test("all three examples reuse the existing scores, while keeping matching findings across languages", () => {
  const cases = audhdExamples.map(profile => {
    const answers = questions.map(({ id, dimension }) => profile.scores[dimension][Number(id.slice(1)) - 1]);
    const old = calculateReport(answers, profile.context);
    const sv = examplePresentation(profile, "sv");
    const nb = examplePresentation(profile, "no");
    assert.deepEqual(sv.indices, [old.indices.adhdIndex, old.indices.autismIndex]);
    assert.deepEqual(sv.axes.map(axis => axis.value), Object.values(old.scores));
    assert.deepEqual(sv.indices, nb.indices);
    assert.deepEqual(sv.findings.map(item => item.id), nb.findings.map(item => item.id));
    assert.notEqual(sv.example.name, nb.example.name);
    for (const { evidence } of [...sv.findings, ...sv.strategies]) {
      for (const item of evidence) {
        const source = questions.findIndex(question => question.id === item.id);
        assert.equal(item.question, questions[source].text);
        assert.equal(item.value, answers[source]);
        assert(item.value >= 3);
      }
    }
    assert.equal(sv.sensory.length, 5);
    assert.equal(sv.masking.length, 5);
    assert.deepEqual(sv.impactEvidence.map(({ id, value }) => [id, value]),
      profile.context.slice(2, 5).map((value, index) => [`K${index + 3}`, value]));
    assert.equal(sv.impact.combined, old.impact.combined);
    assert.equal(sv.axes.flatMap(axis => axis.evidence).length + sv.followupEvidence.length, 54);
    for (const axis of sv.axes) assert(axis.highlights.every(item => axis.evidence.includes(item) && item.value > 0));
    return sv;
  });
  assert(cases[0].indices[0] >= 75 && cases[0].indices[1] < 25);
  assert(cases[1].indices[1] >= 75 && cases[1].indices[0] < 25);
  assert(cases[2].indices.every(value => value >= 75));
  assert.deepEqual(cases.map(item => item.frictions.length), [0, 1, 5]);
  assert.equal(new Set(cases.map(item => item.strategies[0].id)).size, 3);
});

test("zero, isolated and maximal answers only produce analyses with the available evidence", () => {
  const low = buildAudhdPresentation(Array(48).fill(0), context, "sv");
  assert(low.axes.every(axis => axis.value === 0));
  assert.deepEqual(low.frictions, []);
  assert.deepEqual(low.findings, []);
  assert.deepEqual(low.strategies, []);
  const isolated = buildAudhdPresentation(questions.map(q => q.id === "E3" ? 4 : 0), context, "no");
  assert.deepEqual(isolated.findings, []);
  assert.deepEqual(isolated.strategies.map(strategy => strategy.evidence.map(item => item.id)), [["E3"]]);
  const high = buildAudhdPresentation(Array(48).fill(4), context, "no");
  assert(high.axes.every(axis => axis.value === 100));
  assert(high.frictions.every(item => item.answer.value === 4));
  assert.deepEqual(high.frictions.map(item => item.id), ["G1", "G2", "G3", "G4", "G5"]);
  assert.equal(high.strategies.length, 3);
});

test("signature geometry is deterministic, distinguishable and finite across the domain range", () => {
  const zero = Array(8).fill(0);
  const max = Array(8).fill(100);
  const near = [...zero.slice(0, 7), 5];
  assert.deepEqual(signatureGeometry(zero), signatureGeometry([...zero]));
  assert.notDeepEqual(signatureGeometry(zero), signatureGeometry(near));
  for (const values of [zero, near, max]) {
    const geometry = signatureGeometry(values);
    assert(geometry.traces.every(({ points }) => points.every(({ x, y }) => x >= 0 && x <= 400 && y >= 0 && y <= 400)));
  }
  assert.match(signatureSvg(max, "<&"), /<title>&lt;&amp;<\/title>/);
  assert.doesNotMatch(signatureSvg(max, "AuDHD"), /NaN|Infinity|<script/);
});

test("every example produces a downloadable PDF with both Swedish and Norwegian metadata", () => {
  for (const example of audhdExamples) {
    for (const market of ["sv", "no"]) {
      const report = examplePresentation(example, market);
      const pdf = createAudhdPdf(report);
      const output = pdf.output();
      assert.match(output, /^%PDF/);
      assert(output.includes(market === "no" ? "/Lang (nb)" : "/Lang (sv)"));
      assert(pdf.getNumberOfPages() >= 3);
      if (example.slug === "struktur-och-variation") {
        assert(pdf.getNumberOfPages() >= 12 && pdf.getNumberOfPages() <= 18);
        for (const page of [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]) {
          assert(pdf.internal.pages[page].filter(command => / (?:l|c)$/.test(command)).length > 15,
            `results page ${page} should contain its vector figure`);
        }
      }
    }
  }
});

test("graphic links map one-to-one to reported clashes and to the named answer rules", () => {
  const report = examplePresentation(audhdExamples[2], "sv");
  assert.equal(interactionMap([]).marks.filter(mark => mark.kind === "path").length, 0);
  const links = interactionMap(report.frictions).marks.filter(mark => mark.kind === "path" && mark.path.some(command => command.op === "c"));
  assert.equal(links.length, report.frictions.length * 2);
  const labels = interactionMap(report.frictions).marks.filter(mark => mark.kind === "text").map(mark => mark.text);
  assert.deepEqual(labels.filter(value => /^G[1-5]$/.test(value)), report.frictions.map(item => item.id));
  for (const finding of report.findings) {
    const graph = evidenceFigure(finding.evidence, "Underlag").marks;
    assert.equal(graph.filter(mark => mark.kind === "path").length, finding.evidence.length);
    assert.deepEqual(graph.filter(mark => mark.kind === "text" && /^[A-H][1-8]$/.test(mark.text)).map(mark => mark.text),
      finding.evidence.map(item => item.id));
  }
});

test("zero and maximum profiles keep graphics finite with the original scales", () => {
  for (const value of [0, 4]) {
    const report = buildAudhdPresentation(Array(48).fill(value), [0, 0, value, value, value, 0], "no");
    const figures = [neuroMap(report.axes, String), doubleProfile(report, String), impactSummary(report, String), ...report.axes.map(axis => dimensionScale(axis, String))];
    for (const { marks } of figures) for (const mark of marks) {
      if (mark.kind === "path") assert(mark.path.every(command => command.c.every(Number.isFinite)));
      else assert(mark.at.every(Number.isFinite));
    }
    assert.equal(report.impact.combined, value * 25);
  }
});
