import * as adhd from "../adhd-test/test/model";
import * as autism from "../autism-test/test/model";
import { describeArea as adhdArea, impactText as adhdImpact, standoutText as adhdStandout } from "../adhd-test/test/interpretation";
import { describeArea as autismArea, impactText as autismImpact, standoutText as autismStandout } from "../autism-test/test/interpretation";
import { levelTexts as adhdLevels, profileTexts as adhdProfiles } from "../adhd-test/test/copy";
import { levelTexts as autismLevels, profileTexts as autismProfiles } from "../autism-test/test/copy";
import { products, type Product } from "./config";
import { material } from "./material";

export const presentationVersion = "npf-profile-v2" as const;
export type ProfileExample = { slug: string; name: string };
export type NpfEvidence = { id: string; label: string; question: string; value: number; answer: string };

export function parseNpfAnswers(source: unknown): number[] | null {
  if (!Array.isArray(source) || source.length !== 30 || !Array.from(source).every(answer => Number.isInteger(answer) && answer >= 0 && answer <= 4)) return null;
  return Array.from(source);
}

function sourceResult(product: Product, answers: number[]) {
  if (product === "adhd") {
    const result = adhd.calculate(answers);
    return {
      ...result, profileCopy: adhdProfiles[result.profileType], levelCopy: adhdLevels[result.level],
      impact: adhdImpact(result), standout: adhdStandout(result),
      axes: adhd.areas.map(key => ({ name: adhd.areaNames[key], value: result.scores[key], interpretation: adhdArea(key, result.scores[key]) })),
    };
  }
  const result = autism.calculate(answers);
  return {
    ...result, profileCopy: autismProfiles[result.profileType], levelCopy: autismLevels[result.level],
    impact: autismImpact(result), standout: autismStandout(result),
    axes: autism.areas.map(key => ({ name: autism.areaNames[key], value: result.scores[key], interpretation: autismArea(key, result.scores[key]) })),
  };
}

export function buildNpfPresentation(product: Product, raw: number[], example?: ProfileExample) {
  const answers = parseNpfAnswers(raw);
  if (!answers) throw new Error("Incomplete NPF answers");
  const content = material[product];
  const questions = product === "adhd" ? adhd.questions : autism.questions;
  const result = sourceResult(product, answers);
  const items = questions.map(({ text }, index): NpfEvidence => ({
    id: "ABCDEF"[Math.floor(index / 5)] + (index + 1), label: content.labels[index],
    question: text, value: answers[index], answer: adhd.answerLabels[answers[index]],
  }));
  const evidence = (ids: readonly number[]) => ids.map(id => items[id - 1]);
  const axes = result.axes.map((axis, index) => {
    const group = items.slice(index * 5, index * 5 + 5);
    const sorted = [...group].sort((a, b) => b.value - a.value);
    const first = sorted[0];
    const last = sorted[4];
    const variation = first.value === last.value
      ? `Du valde «${first.answer.toLocaleLowerCase("sv-SE")}» på samtliga fem frågor i området.`
      : `Inom området sträcker sig svaren från «${last.answer.toLocaleLowerCase("sv-SE")}» till «${first.answer.toLocaleLowerCase("sv-SE")}».`;
    return {
      id: "ABCDEF"[index], short: content.short[index], name: axis.name,
      value: axis.value, level: axis.value >= 65 ? "Framträdande i svaren" : axis.value < 25 ? "Sällan rapporterat" : "Varierande eller återkommande",
      insight: axis.interpretation + " " + variation,
      evidence: group, highlights: sorted.filter(item => item.value > 0).slice(0, 2),
    };
  });
  const register = content.rules.map(rule => ({ ...rule, evidence: evidence(rule.ids) }));
  const findings = register.filter(rule => rule.evidence.every(item => item.value >= 3))
    .sort((a, b) => Math.min(...b.evidence.map(item => item.value)) - Math.min(...a.evidence.map(item => item.value)));
  const highest = [...items.slice(0, 25)].sort((a, b) => b.value - a.value)[0];
  const strategies = findings.length ? findings.slice(0, 3) : highest.value >= 3 ? [{
    title: "Utforska " + highest.label.toLocaleLowerCase("sv-SE"),
    action: "Välj ett tillfälle där du brukar känna igen det här. Prova att ändra en sak i förberedelserna eller omgivningen vid nästa tillfälle.",
    observe: "Skriv kort vad som hände och om ändringen gjorde situationen hanterligare.",
    evidence: [highest],
  }] : [];
  return {
    version: presentationVersion, product, example, axes, items,
    index: result.symptomIndex, level: result.level, levelCopy: result.levelCopy,
    profile: result.profileType, profileCopy: result.profileCopy, standout: result.standout,
    context: evidence([26, 27, 28, 29, 30]), impact: result.impact,
    supporting: result.supporting, lessClear: result.lessClear, findings, strategies,
    lenses: content.lenses.map(lens => ({ ...lens, evidence: evidence(lens.ids) })),
  };
}
export type NpfPresentation = ReturnType<typeof buildNpfPresentation>;

export function npfExamples(product: Product) {
  return products[product].profiles.map(([slug, name, summary], index) => {
    const example = { slug, name };
    return { ...example, summary, report: buildNpfPresentation(product, [...material[product].examples[index]], example) };
  });
}
