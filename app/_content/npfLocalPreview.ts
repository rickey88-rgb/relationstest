// Enabled only on the explicitly configured development server.
export const npfLocalPreview = process.env.NODE_ENV === "development" && process.env.NEXT_PUBLIC_NPF_LOCAL_PREVIEW === "true";

export function showNpfPreview() {
  if (!npfLocalPreview || typeof window === "undefined") return false;
  const preview = new URLSearchParams(window.location.search).get("preview");
  return preview === "result" || preview === "paywall";
}
