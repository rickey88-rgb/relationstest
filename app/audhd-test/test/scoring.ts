import { marketText, type Market } from "../../_content/market";
import { contextQuestions, questions } from "./questions";
export { contextQuestions, questions } from "./questions";

export const dimensions = ["A", "B", "C", "D", "E", "F", "G", "H"] as const;
export type DimensionKey = typeof dimensions[number];
export const dimensionNames: Record<DimensionKey, string> = {
  A: "Uppmärksamhet & exekutiv funktion", B: "Impulsivitet & rastlöshet", C: "Social kommunikation", D: "Rutiner & flexibilitet", E: "Sensorisk känslighet", F: "Masking & kompensation", G: "AuDHD-friktion", H: "Vardagspåverkan",
};
const dimensionNamesNb: Record<DimensionKey, string> = {
  A: "Oppmerksomhet og eksekutive funksjoner", B: "Impulsivitet og uro", C: "Sosial kommunikasjon", D: "Rutiner og fleksibilitet", E: "Sansefølsomhet", F: "Maskering og kompensering", G: "AuDHD-friksjon", H: "Påvirkning på hverdagen",
};
export const localizedDimensionNames = (market: Market) => marketText(market, dimensionNames, dimensionNamesNb);
export const answerLabels = ["Aldrig", "Sällan", "Ibland", "Ofta", "Nästan alltid"];
export const PRICE_SEK = 79;
export const REPORT_VERSION = "audhd-v1";
export const STORAGE_KEY = "relationsvarning_audhd_state_v1";
export const emptyAnswers = () => Array<number>(questions.length).fill(-1);
export const emptyContextAnswers = () => Array<number>(contextQuestions.length).fill(-1);
export const formatPercent = (value: number, market: Market = "sv") => new Intl.NumberFormat(marketText(market, "sv-SE", "nb-NO"), { maximumFractionDigits: 0 }).format(value);

export function descriptiveLevel(score: number, market: Market = "sv") { return score < 25 ? marketText(market, "lågt", "lavt") : score < 50 ? marketText(market, "vissa drag", "noen trekk") : score < 75 ? marketText(market, "tydliga drag", "tydelige trekk") : marketText(market, "mycket framträdande", "svært fremtredende"); }

export function calculateDimensions(answers: number[]) {
  if (answers.length !== questions.length || !answers.every(value => Number.isInteger(value) && value >= 0 && value <= 4)) throw new Error("Expected 48 complete answers in range 0–4");
  const raw = Object.fromEntries(dimensions.map(key => [key, 0])) as Record<DimensionKey, number>;
  const max = Object.fromEntries(dimensions.map(key => [key, 0])) as Record<DimensionKey, number>;
  questions.forEach((question, index) => { raw[question.dimension] += answers[index]; max[question.dimension] += 4; });
  return Object.fromEntries(dimensions.map(key => [key, raw[key] / max[key] * 100])) as Record<DimensionKey, number>;
}

export function calculatePrimaryIndices(scores: Record<DimensionKey, number>) {
  return { adhdIndex: scores.A * .6 + scores.B * .4, autismIndex: scores.C * .4 + scores.D * .35 + scores.E * .25, maskingIndex: scores.F, frictionIndex: scores.G, functionalIndex: scores.H };
}

// These are product descriptions, never clinical cutoffs. The ±5 zone deliberately avoids a sharp 49/50 result change.
const inZone = (value: number, boundary: number) => Math.abs(value - boundary) <= 5;
export function determineMainProfile(adhd: number, autism: number, scores: Record<DimensionKey, number>, market: Market = "sv") {
  const highest = Math.max(adhd, autism);
  const gap = Math.abs(adhd - autism);
  if (adhd >= 75 && autism >= 75) return marketText(market, "Mycket framträdande kombinationsmönster", "Svært fremtredende kombinasjon av trekk");
  if (inZone(adhd, 50) || inZone(autism, 50) || inZone(adhd, 75) || inZone(autism, 75) || (highest >= 45 && gap <= 5)) return marketText(market, "Gränsnära/ojämn profil", "Sammensatt profil nær en grense");
  if (adhd < 25 && autism < 25) return marketText(market, "Inget tydligt kombinerat mönster", "Ingen tydelig kombinasjon av trekk");
  if (adhd >= 50 && autism >= 50) return gap <= 12 ? marketText(market, "Kombinerat dragmönster", "Kombinasjon av trekk fra begge områder") : adhd > autism ? marketText(market, "ADHD-dominerat kombinationsmönster", "Kombinert profil med mest ADHD-relaterte trekk") : marketText(market, "Autismdominerat kombinationsmönster", "Kombinert profil med mest autismerelaterte trekk");
  if (adhd >= 50) return marketText(market, "Främst ADHD-liknande profil", "Hovedsakelig ADHD-relatert profil");
  if (autism >= 50) return marketText(market, "Främst autismrelaterad profil", "Hovedsakelig autismerelatert profil");
  if (adhd >= 25 && autism >= 25) return marketText(market, "Vissa drag från båda områdena", "Enkelte trekk fra begge områder");
  // A high stand-alone support domain is uneven, not evidence of a combined profile.
  return scores.G >= 50 || scores.F >= 50 ? marketText(market, "Gränsnära/ojämn profil", "Sammensatt profil nær en grense") : marketText(market, "Inget tydligt kombinerat mönster", "Ingen tydelig kombinasjon av trekk");
}

export type SavedState = { reportVersion: string; answers: number[]; contextAnswers: number[]; questionIndex: number; contextIndex: number; unlocked: boolean };
export function parseState(raw: string | null): SavedState | null { try { const state = JSON.parse(raw ?? "null") as Partial<SavedState> | null; if (state?.reportVersion !== REPORT_VERSION || !Array.isArray(state.answers) || state.answers.length !== 48 || !Array.isArray(state.contextAnswers) || state.contextAnswers.length !== 6 || !state.answers.every((v: unknown) => typeof v === "number" && Number.isInteger(v) && v >= -1 && v <= 4) || !state.contextAnswers.every((v: unknown) => typeof v === "number" && Number.isInteger(v) && v >= -1 && v <= 4)) return null; return { reportVersion: REPORT_VERSION, answers: state.answers, contextAnswers: state.contextAnswers, questionIndex: Math.max(0, Math.min(47, state.questionIndex || 0)), contextIndex: Math.max(0, Math.min(5, state.contextIndex || 0)), unlocked: state.unlocked === true }; } catch { return null; } }
