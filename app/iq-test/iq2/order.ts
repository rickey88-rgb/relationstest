import { AREAS, type Area } from "./types";

export const LEGACY_ORDER = "iq2-order-1";
export const CURRENT_ORDER = "iq2-order-2";
export const LEGACY_PRESENTATION = "iq2-presentation-1";
export const PREVIOUS_PRESENTATION = "iq2-presentation-2";
export const CURRENT_PRESENTATION = "iq2-presentation-3";

export const canonicalIds = AREAS.flatMap(area => Array.from({ length: 8 }, (_, i) => `${area}-${i + 1}`));

// Two items per area in each block. Within each area the authored progression
// remains intact; adjacent types vary. This is a fixed, versioned order.
export const orderedIds = [
  "abstract-1", "numeric-1", "spatial-1", "verbal-1", "logic-1", "memory-1",
  "spatial-2", "numeric-2", "verbal-2", "abstract-2", "memory-2", "logic-2",
  "numeric-3", "spatial-3", "verbal-3", "abstract-3", "memory-3", "logic-3",
  "spatial-4", "verbal-4", "numeric-4", "logic-4", "abstract-4", "memory-4",
  "abstract-5", "verbal-5", "spatial-5", "logic-5", "numeric-5", "memory-5",
  "verbal-6", "spatial-6", "numeric-6", "abstract-6", "logic-6", "memory-6",
  "numeric-7", "logic-7", "spatial-7", "verbal-7", "abstract-7", "memory-7",
  "spatial-8", "numeric-8", "verbal-8", "memory-8", "abstract-8", "logic-8",
] as const;

type Versions = { order?: string; presentation?: string };
export function orderVersion(versions: Versions) { return versions.order ?? LEGACY_ORDER; }
export function presentationVersion(versions: Versions) { return versions.presentation ?? LEGACY_PRESENTATION; }
export function knownDesign(versions: Versions) {
  const order = orderVersion(versions), presentation = presentationVersion(versions);
  return (order === LEGACY_ORDER && presentation === LEGACY_PRESENTATION) || (order === CURRENT_ORDER && [PREVIOUS_PRESENTATION, CURRENT_PRESENTATION].includes(presentation));
}
export function displayIds(versions: Versions): readonly string[] {
  if (!knownDesign(versions)) throw new Error("Question order unavailable");
  return orderVersion(versions) === CURRENT_ORDER ? orderedIds : canonicalIds;
}
export function canonicalIndex(versions: Versions, displayIndex: number) {
  return canonicalIds.indexOf(displayIds(versions)[displayIndex]);
}
export function designVersion(versions: Versions) {
  return `${orderVersion(versions)} / ${presentationVersion(versions)}`;
}
export const orderedArea = (id: string) => id.split("-")[0] as Area;
