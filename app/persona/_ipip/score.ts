import { facetNames, questions, questionVersion, type Facet } from "./bank";

export const reportVersion = "persona-ipip-report-sv-1";
export const scoringVersion = "johnson-120-sum-1";
export const domains = {
  E: "Extraversion", O: "Öppenhet", C: "Samvetsgrannhet", A: "Tillmötesgående", N: "Emotionell reaktivitet",
} as const;
export type Domain = keyof typeof domains;
export const domainCodes = Object.keys(domains) as Domain[];
export const facetCodes = Object.keys(facetNames) as Facet[];
export type Answer = number | null;
export type Entry = { id: string; value: Answer };
export type Score = { raw: number; scale: number };
const ids = new Set(questions.map(q => q.id));

function total(values: Answer[], count: number): Score | null {
  if (values.length !== count || values.some(v => v === null)) return null;
  const raw = values.reduce<number>((sum, v) => sum + v!, 0);
  return { raw, scale: 100 * (raw - count) / (4 * count) };
}

export function score(input: unknown) {
  if (!Array.isArray(input) || input.length > questions.length) throw Error("Ogiltig svarsmängd");
  const values = new Map<string, Answer>();
  for (const e of input) {
    if (!e || typeof e !== "object" || !ids.has(e.id) || values.has(e.id)
      || (e.value !== null && (!Number.isInteger(e.value) || e.value < 1 || e.value > 5))) {
      throw Error("Ogiltigt svar eller fråge-id");
    }
    values.set(e.id, e.value);
  }
  const missing: string[] = [];
  const keyed = questions.map(q => {
    const value = values.get(q.id);
    if (value == null) { missing.push(q.id); return null; }
    return q.reverse ? 6 - value : value;
  });
  const facets = {} as Record<Facet, Score | null>;
  const dimensions = {} as Record<Domain, Score | null>;
  for (const f of facetCodes) facets[f] = total(keyed.filter((_, n) => questions[n].facet === f), 4);
  for (const d of domainCodes) dimensions[d] = total(keyed.filter((_, n) => questions[n].facet[0] === d), 24);
  return { questionVersion, scoringVersion, facets, dimensions, missing };
}

export function entries(answers: unknown): Entry[] {
  if (!Array.isArray(answers) || answers.length !== questions.length) throw Error("Fel antal svar");
  return questions.map(({id}, n) => ({ id, value: answers[n] }));
}

export function complete(answers: unknown) {
  const result = score(entries(answers));
  if (result.missing.length) throw Error("Ofullständig profil");
  return { ...result, facets: result.facets as Record<Facet, Score>, dimensions: result.dimensions as Record<Domain, Score> };
}
export type Profile = ReturnType<typeof complete>;
export function parse(input: unknown) {
  const obj = input as Record<string, unknown> | null;
  if (!obj || obj.questionVersion !== questionVersion || obj.reportVersion !== reportVersion ||
    Object.keys(obj).sort().join() !== "answers,questionVersion,reportVersion") throw Error("Fel version");
  complete(obj.answers);
  return { questionVersion, reportVersion, answers: [...obj.answers as number[]] };
}
