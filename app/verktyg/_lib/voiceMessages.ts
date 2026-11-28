
import { describeTime, MINUTE, SECOND, type Phase, type Session } from "./countdown";

export const voiceFrequencies = [
  { id: "sparse", label: "Sparsam", spacing: 3 * MINUTE, limit: 2 },
  { id: "balanced", label: "Balanserad", spacing: 100 * SECOND, limit: 4 },
  { id: "frequent", label: "Tätare", spacing: 65 * SECOND, limit: 6 },
] as const;

export type VoiceFrequency = typeof voiceFrequencies[number]["id"];

const generalEncouragement = [
  "En sak i taget räcker.",
  "Gör nästa steg så litet som du behöver.",
  "Du får anpassa tempot efter dagsformen.",
  "Om det känns svårt kan du göra det enklare.",
  "Det kan räcka att göra en liten del.",
  "Planen får ändras om du behöver det.",
  "Det finns utrymme att göra det här på ditt sätt.",
  "Allt behöver inte hinnas med på en gång.",
  "Resten kan få vänta till en annan stund.",
  "En enkel början kan räcka.",
  "Ge dig själv en stund att hitta rytmen.",
  "En mindre version av det du tänkte går också bra.",
];

const focusEncouragement = [
  "Om du tappar tråden kan du börja om där du är.",
  "Välj en liten del av uppgiften att stanna vid en stund.",
  "Det är okej att tänka på bara nästa steg.",
  "Om tankarna drar iväg kan du återvända till en sak.",
  "Ett utkast får vara just ett utkast.",
  "Du kan låta sådant som dyker upp vänta till pausen.",
  "Du behöver inte bli färdig under det här passet.",
  "Gör det enkelt att hitta tillbaka om du blir avbruten.",
  "Ta den del av uppgiften som känns möjlig just nu.",
  "Det går bra att jobba vidare i din egen takt.",
  "Fokuset får komma och gå. Nästa steg finns kvar.",
  "Det räcker att ge uppgiften lite plats en stund.",
];

const breakEncouragement = [
  "Du får låta pausen vara tom.",
  "Om det känns skönt kan du vila blicken en stund.",
  "Du kan byta ställning om du vill.",
  "Nästa pass behöver inte planeras just nu.",
  "Känn efter om du vill röra på dig eller sitta kvar.",
  "Det går bra att bara sitta en stund.",
  "Pausen är till för det som känns vilsamt för dig.",
  "Om du vill kan du hämta något att dricka.",
  "Ge dig själv en stund innan du väljer vad du gör härnäst.",
  "En paus behöver inte fyllas med något.",
  "Det du höll på med får vänta en stund.",
  "Du kan låta blicken hitta något en bit bort.",
];

export function encouragement(phase: Phase | null, used: ReadonlySet<string>, random = Math.random): string | undefined {
  const phrases = phase === "focus" ? focusEncouragement : phase ? breakEncouragement : generalEncouragement;
  let choices = phrases.filter((text) => !used.has(text));
  if (!choices.length && phase) choices = generalEncouragement.filter((text) => !used.has(text));
  return choices[Math.floor(random() * choices.length)];
}

export function voiceCheckpoints(totalMs: number, frequency: VoiceFrequency) {
  // Short intervals have at most one check-in and none under one minute.
  if (totalMs < MINUTE) return [];
  if (totalMs < 2 * MINUTE) return frequency === "sparse" ? [] : [Math.floor(totalMs / (2 * SECOND)) * SECOND];

  const { spacing, limit } = voiceFrequencies.find(({ id }) => id === frequency) ?? voiceFrequencies[1];
  const count = Math.max(1, Math.min(limit, Math.floor(totalMs / spacing)));
  const checkpoints = [];
  for (let index = 1; index <= count; index++) {
    const elapsedSeconds = Math.round((totalMs * index) / ((count + 1) * SECOND));
    checkpoints.push(elapsedSeconds * SECOND);
  }
  return checkpoints;
}

export const FRESH_SPEECH_MS = 2 * SECOND;

export type VoiceSample = { now: number; elapsed: number };

export function checkpointCrossed(checkpoints: readonly number[], previous: VoiceSample | null, sample: VoiceSample) {
  if (!previous || sample.now - previous.now > FRESH_SPEECH_MS || sample.now < previous.now) return -1;
  return checkpoints.findIndex((point) => point > previous.elapsed && point <= sample.elapsed && sample.elapsed - point <= FRESH_SPEECH_MS);
}

export function remainingMessage(remaining: number, phase: Phase | null) {
  const ending = phase === "focus" ? " av fokuspasset" : phase ? " av pausen" : "";
  const amount = describeTime(remaining).replace(/\b1 (minut|sekund)\b/g, "en $1");
  return `Det är ${amount} kvar${ending}.`;
}

export function transitionMessage(previous: Phase | null, next: Session) {
  if (!previous) return "Tiden är slut.";
  const completed = previous === "focus" ? "Fokuspasset är klart." : "Pausen är slut.";
  const running = next.clock.status === "running";
  if (next.phase === "focus") return `${completed} ${running ? "Nästa fokuspass har börjat." : "Nästa fokuspass är redo när du vill."}`;
  const kind = next.phase === "long" ? "En lång paus" : "En kort paus";
  return `${completed} ${kind} ${running ? "har börjat." : "är redo när du vill."}`;
}
