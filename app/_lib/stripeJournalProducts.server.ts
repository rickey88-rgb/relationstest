import { identifyPaymentProduct, type PaymentProductKey } from "./paymentProductCatalog.server";

// Stripe Product IDs survive display-name changes. This catalogue is isolated
// from Checkout, entitlements and the original webhook product map.
const productAliases: Readonly<Record<string, PaymentProductKey>> = {
  prod_VG9BLp1747QvOi: "adhd_test",
  prod_VWFo9E8vSScRj5: "adhd_test",
  prod_VWFj8scPOttDm9: "adhd_test",
  prod_VGWNogqNopSaFe: "autism_test",
  prod_VWFqvSUNm3jY41: "autism_test",
  prod_VKvq9st9Cw2chO: "audhd_test",
  prod_Vh325Z0WEF5hUj: "audhd_test_no",
  prod_VLMfX2wXIkzyGB: "hsp_test",
  prod_VMZNMQcOwaBFhd: "iq_test",
  prod_U2TzGyBzxbHgyI: "iq_test",
  prod_U1yrLEQe2wRC6w: "iq_test",
  prod_U1hwFuJlj4kcDv: "iq_test",
  prod_VLpj517KKJWqYl: "ptsd_test",
  prod_VJdHtMVVwJCwbA: "angest_test",
  prod_VFkC2TLSkEYrnP: "screening_test",
  prod_VDqGUyvH9reZzk: "screening_test",
  prod_VDqAouE4ge0MIR: "screening_test",
  prod_TyeaZrOlYwumgb: "screening_test",
  prod_TuzSPoft6KoCZd: "screening_test",
  prod_VFkJ1lt8KjxFjx: "psychological_abuse_test",
  prod_VCVVb7khC5Ayez: "psychological_abuse_test",
  prod_VFkFC9dB4dcyev: "attachment_test",
  prod_VD8ccPwe419X0f: "attachment_test",
  prod_VFkMppbqI5kubP: "codependency_test",
  prod_VD9aXl2d1iiW2K: "codependency_test",
  prod_VFkOxWvQWHsMCz: "gaslighting_test",
  prod_VDAzh1KkBUIrUc: "gaslighting_test",
  prod_VFkL27gd07tCt8: "trauma_bond_test",
  prod_VDC3Ok2qy9hN3w: "trauma_bond_test",
  prod_VFkG0dJgpWiEnr: "narcissist_partner",
  prod_VD68KvX7kuk6oK: "narcissist_partner",
  prod_VFkAO0eF8VH03y: "narcissism_selftest",
  prod_VEC478ElSFnyOn: "narcissism_selftest",
  prod_VfGkhWv1VEmuln: "persona_test",
  prod_VNbKHCUkCP07p3: "audhd_bok",
  prod_VNbPkzs40YMs2E: "audhd_bok",
  prod_VOEk6abNdB0GWm: "autism_bok",
  prod_VOEmvkbNajjGJ6: "autism_bok",
  prod_VOqtgXhtdgZKMy: "adhd_deluxe",
  prod_VOqwK7476vttvG: "adhd_deluxe",
  prod_VgPhVaQXxLnlkK: "overthinking_book",
  prod_VgkGq8OEO7Wh4c: "steinler_book",
  prod_Vgp5br40XXRv8F: "lite_autism_book",
  prod_Vh32kqcpFOOEbb: "hjernen_i_kryssild",
};

export function journalProduct(productIds: (string | null)[], priceIds: string[], paymentLinkId: string | null) {
  const shared = identifyPaymentProduct({ priceIds, paymentLinkId });
  const products = new Set(productIds.map(id => id?.startsWith("prod_") ? productAliases[id] : undefined));
  const [first] = Array.from(products);
  if (products.size === 1 && first) return { key: first, shared };
  if (products.size > 1 || new Set(productIds).size > 1) return { key: "unmapped", shared } as const;
  return { key: shared, shared };
}
