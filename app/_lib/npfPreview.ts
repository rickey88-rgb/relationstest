import { questions as adhdQuestions } from "../adhd-test/test/questions";
import { questions as autismQuestions } from "../autism-test/test/questions";
import { questions as audhdQuestions } from "../audhd-test/test/questions";
import type { Market } from "../_content/market";

export type PreviewProduct = "adhd" | "autism" | "audhd";
export type FreeResultEdition = "preview-v1" | "legacy";

/** Preserve the free summary promised to anyone with an older, started attempt. */
export function freeResultEdition(raw: string | null, answers: readonly number[]): FreeResultEdition {
  if (!raw || !answers.some(value => value >= 0)) return "preview-v1";
  try {
    return JSON.parse(raw)?.freeResultEdition === "preview-v1" ? "preview-v1" : "legacy";
  } catch { return "legacy"; }
}

const swedishFrequency = ["aldrig", "sällan", "ibland", "ofta", "mycket ofta"];
const audhdFrequency = ["aldrig", "sällan", "ibland", "ofta", "nästan alltid"];
const norwegianFrequency = ["aldri", "sjelden", "av og til", "ofte", "nesten alltid"];

/** Fixed questions, not the highest scores: no cherry-picking or overall inference. */
export function npfPreview(product: PreviewProduct, answers: readonly number[], market: Market = "sv") {
  const questions = product === "adhd" ? adhdQuestions : product === "autism" ? autismQuestions : audhdQuestions;
  const labels = product !== "audhd" ? swedishFrequency : market === "no" ? norwegianFrequency : audhdFrequency;
  function frequency(id: number | string) {
    const position = questions.findIndex(question => question.id === id);
    const value = answers[position];
    if (!Number.isInteger(value) || value < 0 || value > 4) throw new Error("Preview requires valid answers");
    return labels[value];
  }
  if (product === "adhd") return {
    title: "Uppmärksamhet och koncentration",
    observation: `Du uppger att tankarna ${frequency(1)} glider iväg när du försöker lyssna på någon, och att du ${frequency(4)} tappar fokus under längre koncentrationskrävande uppgifter.`,
  };
  if (product === "autism") return {
    title: "Sinnesintryck och återhämtning",
    observation: `På påståendet om att ljud som andra verkar kunna ignorera kan störa dig starkt svarade du ”${frequency(16)}”. På påståendet om återhämtningsbehov efter många intryck svarade du ”${frequency(20)}”.`,
  };
  if (market === "no") return {
    title: "Struktur og spontanitet",
    observation: `På spørsmålet om å ønske faste rutiner, men samtidig bli lei av dem eller ha vanskelig for å følge dem, svarte du «${frequency("G1")}». På spørsmålet om å like egen spontanitet, men bli stresset av andres planendringer, svarte du «${frequency("G3")}».`,
  };
  return {
    title: "Struktur och spontanitet",
    observation: `På frågan om att vilja ha fasta rutiner men samtidigt tröttna på dem eller ha svårt att följa dem svarade du ”${frequency("G1")}”. På frågan om att uppskatta egen spontanitet men bli stressad av andras planändringar svarade du ”${frequency("G3")}”.`,
  };
}
