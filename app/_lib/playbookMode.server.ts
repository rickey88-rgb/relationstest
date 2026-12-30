import { applicationOrigin } from "./authConfig.server";

export function playbookMode() {
  const host = new URL(applicationOrigin()).hostname;
  const production = ["www.relationsvarning.se", "relationsvarning.se"].includes(host);
  const sandbox = process.env.OVERTHINKING_BOOK_STRIPE_TEST_MODE === "true";
  const key = process.env.STRIPE_SECRET_KEY?.trim() ?? "";
  if (!production && process.env.VERCEL_ENV !== "production" && sandbox && /^(sk|rk)_test_/.test(key)) return "test";
  if (production && process.env.VERCEL_ENV === "production" && !sandbox && /^(sk|rk)_live_/.test(key)) return "live";
  return null;
}

export function playbookPublicSale() {
  return process.env.VERCEL_ENV !== "production" || process.env.ADHD_PLAYBOOK_PUBLIC_SALE === "true";
}
