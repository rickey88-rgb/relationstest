import { npfProfileProduct } from "./config";
import { buildNpfPresentation, parseNpfAnswers } from "./presentation";

/** Pass in data only after the account service verifies payment, ownership and consent. */
export function verifiedNpfPresentation(productId: string, data: unknown) {
  const product = npfProfileProduct(productId);
  if (!product || !data || typeof data !== "object" || !("answers" in data)) return undefined;
  const answers = parseNpfAnswers(data.answers);
  return answers ? buildNpfPresentation(product, answers) : undefined;
}
