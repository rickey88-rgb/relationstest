import type { Market } from "../../_content/market";
import { questions, type Dimension } from "../test/questions";
import { buildAudhdPresentation } from "./presentation";

type Example = { slug: string; name: readonly [string, string]; scores: Record<Dimension, readonly number[]>; context: number[] };

export const audhdExamples: readonly Example[] = [
  {
    slug: "fokus-och-tempo", name: ["Fokus och tempo", "Fokus og tempo"],
    scores: { A: [4, 4, 4, 3, 4, 3, 3, 3], B: [4, 3, 4, 3, 3, 3], C: [1, 0, 1, 1, 0, 1, 0], D: [0, 1, 2, 0, 1, 0, 1], E: [1, 0, 0, 0, 1], F: [1, 0, 1, 1, 0], G: [0, 0, 0, 0, 0], H: [3, 4, 1, 1, 3] },
    context: [3, 3, 4, 1, 2, 0],
  },
  {
    slug: "intryck-och-aterhamtning", name: ["Intryck och återhämtning", "Inntrykk og restitusjon"],
    scores: { A: [1, 0, 0, 1, 0, 1, 0, 1], B: [0, 0, 1, 0, 0, 1], C: [3, 4, 3, 3, 4, 4, 3], D: [4, 4, 2, 4, 4, 4, 2], E: [4, 3, 3, 1, 4], F: [4, 3, 3, 4, 4], G: [0, 0, 2, 0, 0], H: [3, 2, 3, 3, 4] },
    context: [3, 2, 2, 3, 4, 1],
  },
  {
    slug: "struktur-och-variation", name: ["Struktur och variation", "Struktur og variasjon"],
    scores: { A: [4, 4, 3, 4, 4, 3, 3, 4], B: [3, 3, 4, 3, 4, 3], C: [3, 3, 3, 3, 4, 4, 3], D: [4, 4, 4, 3, 4, 3, 4], E: [4, 4, 3, 2, 4], F: [4, 3, 3, 4, 4], G: [4, 4, 4, 4, 4], H: [3, 4, 3, 4, 4] },
    context: [3, 3, 4, 3, 4, 0],
  },
];

export function examplePresentation(example: Example, market: Market) {
  return buildAudhdPresentation(
    questions.map(({ id, dimension }) => example.scores[dimension][Number(id.slice(1)) - 1]),
    example.context, market, { slug: example.slug, name: example.name[market === "no" ? 1 : 0] },
  );
}
