
"use client";

import { useMemo, useSyncExternalStore } from "react";
import { MAX_SECONDS, type Schedule } from "./countdown";
import type { TimerId } from "./catalog";
import { voiceFrequencies, type VoiceFrequency } from "./voiceMessages";

const defaultThemes = {
  "visuell-timer": "hav",
  timstock: "sand",
  "pomodoro-timer": "skymning",
} as const;

export const themes = [
  { id: "hav", name: "Hav" },
  { id: "sand", name: "Sand" },
  { id: "skymning", name: "Skymning" },
  { id: "skog", name: "Skog" },
] as const;

export const signals = [
  { id: "silent", name: "Tyst" },
  { id: "soft", name: "Mjuk ton" },
  { id: "double", name: "Två toner" },
] as const;

export const MAX_ACTIVITY_NAME = 80;
export type Signal = typeof signals[number]["id"];
type Theme = typeof themes[number]["id"];

export type Preferences = Schedule & {
  durationSeconds: number;
  showDigital: boolean;
  theme: Theme;
  signal: Signal;
  activityName: string;
};

export type VoicePreferences = {
  enabled: boolean;
  announceTime: boolean;
  encourage: boolean;
  frequency: VoiceFrequency;
  voiceId: string;
  volume: number;
  rate: number;
};

function between(value: unknown, min: number, max: number, fallback: number) {
  return typeof value === "number" && value >= min && value <= max ? value : fallback;
}

function integer(value: unknown, max: number, fallback: number) {
  return Number.isInteger(value) ? between(value, 1, max, fallback) : fallback;
}

function parseSettings<T>(raw: string): Partial<T> {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === "object") return parsed;
  } catch { /* Preferences can be cleared or changed by the browser. */ }
  return {};
}

function readPreferences(raw: string, id: TimerId): Preferences {
  const data = parseSettings<Preferences>(raw);
  return {
    durationSeconds: integer(data.durationSeconds, MAX_SECONDS, 600),
    focusMinutes: integer(data.focusMinutes, 180, 25),
    shortMinutes: integer(data.shortMinutes, 180, 5),
    longMinutes: integer(data.longMinutes, 180, 15),
    showDigital: data.showDigital !== false,
    theme: themes.find((theme) => theme.id === data.theme)?.id ?? defaultThemes[id],
    signal: signals.find((signal) => signal.id === data.signal)?.id ?? "silent",
    autoBreaks: data.autoBreaks === true,
    autoFocus: data.autoFocus === true,
    activityName: typeof data.activityName === "string" ? data.activityName.slice(0, MAX_ACTIVITY_NAME) : "",
  };
}

function readVoicePreferences(raw: string): VoicePreferences {
  const data = parseSettings<VoicePreferences>(raw);
  return {
    enabled: data.enabled === true,
    announceTime: data.announceTime !== false,
    encourage: data.encourage === true,
    frequency: voiceFrequencies.find(({ id }) => id === data.frequency)?.id ?? "balanced",
    voiceId: typeof data.voiceId === "string" ? data.voiceId.slice(0, 512) : "",
    volume: between(data.volume, 0, 1, .75),
    rate: between(data.rate, .7, 1.3, 1),
  };
}

function preferencesStore<T extends object>(key: string, read: (raw: string) => T) {
  const listeners = new Set<() => void>();
  let memory: string | undefined;

  function getSnapshot() {
    if (memory !== undefined) return memory;
    try { return localStorage.getItem(key) ?? ""; } catch { return ""; }
  }

  return {
    subscribe(listener: () => void) {
      const onStorage = (event: StorageEvent) => {
        if (event.key === key || event.key === null) {
          memory = undefined;
          listener();
        }
      };
      listeners.add(listener);
      window.addEventListener("storage", onStorage);
      return () => {
        window.removeEventListener("storage", onStorage);
        listeners.delete(listener);
      };
    },
    getSnapshot,
    getServerSnapshot: () => "",
    read,
    save(values: Partial<T>) {
      const next = JSON.stringify({ ...read(getSnapshot()), ...values });
      try { localStorage.setItem(key, next); memory = undefined; }
      catch { memory = next; }
      for (const listener of listeners) listener();
    },
  };
}

function useStore<T extends object>(store: ReturnType<typeof preferencesStore<T>>) {
  const raw = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
  const preferences = useMemo(() => store.read(raw), [raw, store]);
  return { preferences, save: store.save };
}

export function usePreferences(id: TimerId) {
  const store = useMemo(() => preferencesStore(`rv_tool_preferences_v1:${id}`, (raw) => readPreferences(raw, id)), [id]);
  return useStore(store);
}

const voiceStore = preferencesStore("rv_tool_voice_v1", readVoicePreferences);

export function useVoicePreferences() {
  return useStore(voiceStore);
}
