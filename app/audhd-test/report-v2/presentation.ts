import type { Market } from "../../_content/market";
import { answerLabels, calculateReport, contextQuestions, descriptiveLevel, dimensions, questions } from "../test/model";
import { answerLabelsNb, contextQuestionsNb, questionsNb } from "../test/questions.nb";
import { dimensionContent, directStrategies, frictionItems, itemLabel, patterns } from "./content";
import { editorial } from "./editorial";

export const audhdPresentationVersion = "audhd-presentation-v2" as const;

export type Evidence = { id: string; label: string; question: string; value: number; answer: string };
export type ExampleIdentity = { slug: string; name: string };

export function buildAudhdPresentation(answers: number[], context: number[], market: Market, example?: ExampleIdentity) {
  const language = market === "no" ? 1 : 0;
  const report = calculateReport(answers, context, market);
  const questionnaire = market === "no" ? questionsNb : questions;
  const followup = market === "no" ? contextQuestionsNb : contextQuestions;
  const labels = market === "no" ? answerLabelsNb : answerLabels;
  const wording = editorial[market];
  const evidence = new Map<string, Evidence>();
  questionnaire.forEach(({ id, text }, index) => evidence.set(id, {
    id, label: itemLabel(id)?.[language] ?? text, question: text, value: answers[index], answer: labels[answers[index]],
  }));
  function response(id: string) {
    const item = evidence.get(id);
    if (!item) throw new Error("Missing versioned AuDHD question");
    return item;
  }
  const axes = dimensions.map(id => {
    const items = questionnaire.filter(item => item.dimension === id).map(item => response(item.id));
    const ordered = [...items].sort((a, b) => b.value - a.value);
    const first = ordered[0];
    const last = ordered[ordered.length - 1];
    const positives = ordered.filter(item => item.value > 0);
    const highlights = positives.slice(0, 2);
    const insight = first.value === 0 ? wording.zero
      : positives.length === 1 ? wording.single
      : first.value === last.value ? wording.even(first.answer, items.length)
      : wording.spread(first.answer, last.answer);
    return {
      id, name: dimensionContent[id].name[language], short: dimensionContent[id].short[language],
      group: dimensionContent[id].group, value: report.scores[id], level: descriptiveLevel(report.scores[id], market),
      evidence: items, highlights, insight,
    };
  });
  const frictions = frictionItems.map(({ id, sides, related }) => ({
    id, sides: [sides[0][language], sides[1][language]] as const, answer: response(id),
    related: related.map(response),
  })).filter(item => item.answer.value > 0).sort((a, b) => b.answer.value - a.answer.value);
  const findings = patterns.map(pattern => {
    const items = pattern.evidence.map(response);
    return { pattern, items, strength: Math.min(...items.map(item => item.value)) };
  }).filter(item => item.strength >= 3).sort((a, b) => b.strength - a.strength || b.items.length - a.items.length)
    .map(({ pattern, items }) => ({
      id: pattern.id, title: pattern.title[language], observation: pattern.observation[language],
      evidence: items, action: pattern.action[language], check: pattern.check[language],
    }));
  const direct = directStrategies.map(strategy => ({ strategy, item: response(strategy.id) }))
    .filter(({ item }) => item.value >= 3).sort((a, b) => b.item.value - a.item.value)[0];
  const strategies = findings.length ? findings.slice(0, 3) : direct ? [{
    id: direct.strategy.id, title: direct.strategy.title[language], evidence: [direct.item],
    action: direct.strategy.action[language], check: direct.strategy.check[language],
  }] : [];
  const followupEvidence = followup.map(({ id, text, options }, index): Evidence => ({
    id, question: text, label: itemLabel(id)?.[language] ?? text, value: context[index],
    answer: options[context[index]] ?? options[options.length - 1],
  }));
  return {
    version: audhdPresentationVersion, market, locale: market === "no" ? "nb-NO" : "sv-SE", example,
    profile: report.profileType, indices: [report.indices.adhdIndex, report.indices.autismIndex] as const,
    indexLevels: [descriptiveLevel(report.indices.adhdIndex, market), descriptiveLevel(report.indices.autismIndex, market)] as const,
    profileNotes: [report.adhd, report.autism] as const,
    axes, frictions, sensory: axes[4].evidence, masking: axes[5].evidence,
    maskingAnalysis: report.masking, impact: report.impact, development: report.development,
    nuances: report.contradicting, findings, strategies,
    followupEvidence, impactEvidence: followupEvidence.slice(2, 5),
    everydayEvidence: axes[7].evidence, energy: followupEvidence[4],
  };
}

export type AudhdPresentation = ReturnType<typeof buildAudhdPresentation>;
