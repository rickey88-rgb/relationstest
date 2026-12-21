const key = "iq2-memory-response";
type Draft = { attemptId: string; questionId: string; values: number[] };

export function readMemoryDraft(attemptId: string, questionId: string): Draft | null {
  try {
    const draft: Draft | null = JSON.parse(sessionStorage.getItem(key) ?? "null");
    return draft?.attemptId === attemptId && draft.questionId === questionId && Array.isArray(draft.values) && draft.values.every(Number.isInteger) ? draft : null;
  } catch { return null; }
}
export function saveMemoryDraft(attemptId: string, questionId: string, values: number[]) {
  try { sessionStorage.setItem(key, JSON.stringify({ attemptId, questionId, values })); } catch {}
}
export function clearMemoryDraft(attemptId: string, questionId: string) {
  if (readMemoryDraft(attemptId, questionId)) try { sessionStorage.removeItem(key); } catch {}
}
