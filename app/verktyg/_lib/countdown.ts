
export const SECOND = 1_000;
export const MINUTE = 60 * SECOND;
export const MAX_SECONDS = 24 * 60 * 60;

export const phaseNames = { focus: "Fokus", short: "Kort paus", long: "Lång paus" };
export type Phase = keyof typeof phaseNames;

export type Schedule = {
  focusMinutes: number;
  shortMinutes: number;
  longMinutes: number;
  autoBreaks: boolean;
  autoFocus: boolean;
};

type Clock =
  | { status: "ready" | "paused" | "complete"; remainingMs: number; deadline: null }
  | { status: "running"; deadline: number };

export type Session = {
  clock: Clock;
  totalMs: number;
  phase: Phase | null;
  completedFocus: number;
};

export function ready(totalMs: number, phase: Phase | null = null, completedFocus = 0): Session {
  return { clock: { status: "ready", remainingMs: totalMs, deadline: null }, totalMs, phase, completedFocus };
}

export function millisecondsFor(phase: Phase, schedule: Schedule) {
  return schedule[`${phase}Minutes`] * MINUTE;
}

export function remainingAt(session: Session, now: number) {
  return session.clock.status === "running"
    ? Math.max(0, Math.min(session.totalMs, session.clock.deadline - now))
    : session.clock.remainingMs;
}

export function start(session: Session, now: number): Session {
  const remaining = session.clock.status === "complete" ? session.totalMs : remainingAt(session, now);
  return { ...session, clock: { status: "running", deadline: now + remaining } };
}

export function pause(session: Session, now: number): Session {
  return { ...session, clock: { status: "paused", deadline: null, remainingMs: remainingAt(session, now) } };
}

export function extendBreak(session: Session): Session {
  const { clock } = session;
  return {
    ...session,
    totalMs: session.totalMs + MINUTE,
    clock: clock.status === "running"
      ? { ...clock, deadline: clock.deadline + MINUTE }
      : { ...clock, remainingMs: clock.remainingMs + MINUTE },
  };
}

export function finish(session: Session, schedule: Schedule, now: number): Session {
  if (!session.phase) return { ...session, clock: { status: "complete", deadline: null, remainingMs: 0 } };

  const focused = session.phase === "focus";
  const completedFocus = session.completedFocus + Number(focused);
  const phase = focused ? (completedFocus % 4 === 0 ? "long" : "short") : "focus";
  const next = ready(millisecondsFor(phase, schedule), phase, completedFocus);

  // Start at the time the transition can actually be shown. After suspension,
  // this avoids immediately consuming a pause or counting unseen focus passes.
  const autoStart = focused ? schedule.autoBreaks : schedule.autoFocus;
  return autoStart ? start(next, now) : next;
}

export function formatTime(milliseconds: number) {
  const seconds = Math.ceil(milliseconds / SECOND);
  const minutes = Math.floor(seconds / 60);
  const secondsPart = String(seconds % 60).padStart(2, "0");
  if (minutes < 60) return `${String(minutes).padStart(2, "0")}:${secondsPart}`;
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}:${secondsPart}`;
}

export function describeTime(milliseconds: number) {
  const seconds = Math.ceil(milliseconds / SECOND);
  const minutes = Math.floor(seconds / 60);
  const secondsPart = seconds % 60;
  const parts = [];
  if (minutes) parts.push(`${minutes} ${minutes === 1 ? "minut" : "minuter"}`);
  if (secondsPart || !minutes) parts.push(`${secondsPart} ${secondsPart === 1 ? "sekund" : "sekunder"}`);
  return parts.join(" och ");
}
