export type ReportTarget = { id: string; product: string };

export function parseReportTarget(value: unknown): ReportTarget | null {
  if (!value || typeof value !== "object") return null;
  const { id, product } = value as Partial<ReportTarget>;
  if (typeof id !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(id)
    || typeof product !== "string" || !/^[a-z][a-z0-9_]{1,63}$/.test(product)) return null;
  return { id, product };
}

export function readReportLink(hash: string) {
  if (!hash.startsWith("#report?")) return null;
  const params = new URLSearchParams(hash.slice(8));
  if (params.size !== 2) return null;
  return parseReportTarget({ id: params.get("id"), product: params.get("product") });
}

/** Navigation only. The reader still requires the matching account or guest proof. */
export function reportLink(target: ReportTarget) {
  const report = parseReportTarget(target);
  if (!report) throw new Error("Report link unavailable");
  return "https://www.relationsvarning.se/mina-sidor#report?" + new URLSearchParams(report).toString();
}
