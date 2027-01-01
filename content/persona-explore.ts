import type { KnowledgeLink } from "./persona-big-five-factors";

export const explore = {
  social: { href: "/introvert-extrovert-test", label: "Är du introvert eller extrovert?" },
  profile: { href: "/personlighetsprofil-test", label: "Din personlighetsprofil i vardagen" },
  strengths: { href: "/personliga-styrkor-test", label: "Vilka är dina personliga styrkor?" },
  types: { href: "/personlighetstyper", label: "Personlighetstyper och skalor" },
  traits: { href: "/personlighetsdrag", label: "Personlighetsdrag i vardagen" },
  colors: { href: "/personlighetstest-farger", label: "Vad betyder färgerna i personlighetstest?" },
  models: { href: "/mbti-eller-big-five", label: "MBTI eller Big Five?" },
  jobs: { href: "/personlighetstest-jobb", label: "Personlighetstest inför ett jobb" },
  self: { href: "/sjalvkannedom", label: "Övningar för bättre självkännedom" },
} as const satisfies Record<string, KnowledgeLink>;
