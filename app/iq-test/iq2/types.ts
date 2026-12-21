export const VERSION = { questions: "iq2-questions-1", score: "iq2-balanced-2", report: "iq2-report-2", exposure: "iq2-exposure-1" } as const;
export const DURATION = 35 * 60 * 1000;
export const PRICE = 79;
export const AREAS = ["abstract", "spatial", "numeric", "memory", "verbal", "logic"] as const;
export type Area = typeof AREAS[number];
export const LABELS: Record<Area, string> = { abstract: "Abstrakt resonemang", spatial: "Spatial förmåga", numeric: "Numeriskt resonemang", memory: "Arbetsminne", verbal: "Verbal förmåga", logic: "Logiskt resonemang" };
export const SHORT: Record<Area, string> = { abstract: "Abstrakt", spatial: "Spatialt", numeric: "Numeriskt", memory: "Arbetsminne", verbal: "Verbalt", logic: "Logiskt" };
export type Vec = [number, number, number];
export type Visual = { kind: "bits"; bits: number } | { kind: "blocks"; cubes: Vec[] } | { kind: "cube"; faces: string[] } | { kind: "net"; cells: [number, number, string][] } | { kind: "text"; text: string };
export type MemorySpec = { mode: "visual" | "digits" | "reverse" | "positions"; count: number; on: number; gap: number; grid: number };
export type Tone = "cobalt" | "emerald" | "copper" | "teal" | "amethyst";
export type Presentation =
  | { kind: "equations"; givens: string[]; target: string }
  | { kind: "analogy"; first: [string,string]; second: string }
  | { kind: "conditions"; introduction?: string; conditions: string[] }
  | { kind: "sequence"; numbers: string[] }
  | { kind: "statement"; text: string };
export type Question = { id: string; version: string; area: Area; type: string; difficulty: number; prompt: string; hint?: string; cells?: (Visual | null)[]; columns?: number; stimulus?: Visual; options: Visual[]; memory?: MemorySpec; presentation?: Presentation; tone?: Tone; emphasis?: "numeric" | "reverse" };
export type BankItem = Question & { correct: number | number[]; explanation: string; weight: number; calibration: null; sequence?: number[]; audit: string };
export type Answer = { value: number | number[] | null; ms: number; interrupted?: boolean; itemId?: string };
export type Axis = { area: Area; correct: number; answered: number; interrupted: number; total: number };
export type Report = { version: {questions:string;score:string;report:string;exposure:string;order?:string;presentation?:string}; range?: "below"|"within"|"above"; total?:number; reasoningRaw?:number; adjusted?:number; theoretical?:boolean; iq: number | null; percentile: number | null; model: string | null; raw: number; answered: number; interrupted: number; axes: Axis[]; difficulty: { level: number; correct: number; total: number }[]; memory: { type: string; correct: number; total: number; interrupted: number }[]; even: boolean; strongest: Area[]; weakest: Area[]; summary: string; limited: boolean; example?: string };
export type Teaser = { answered: number; areas: number; observation: string; eligible: boolean };
export type View = { attemptId: string; now: number; deadline: number; index: number; question: Question | null; memoryStarted: boolean; finished: boolean; teaser?: Teaser; commerce: boolean; order?:string; presentation?:string };
