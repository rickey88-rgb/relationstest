
"use client";

import { useMemo, useSyncExternalStore } from "react";
import { MAX_SECONDS, type Schedule } from "./countdown";
import type { ToolId } from "./catalog";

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

export type Signal = typeof signals[number]["id"];
type Theme = typeof themes[number]["id"];

export type Preferences = Schedule & {
  durationSeconds: number;
  showDigital: boolean;
  theme: Theme;
  signal: Signal;
};

function boundedNumber(value: unknown, max: number, fallback: number) {
  return typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= max ? value : fallback;
}

function readPreferences(raw: string, id: ToolId): Preferences {
  let data: Partial<Preferences> = {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === "object") data = parsed;
  } catch { /* Preferences can be cleared or changed by the browser. */ }
  return {
    durationSeconds: boundedNumber(data.durationSeconds, MAX_SECONDS, 600),
    focusMinutes: boundedNumber(data.focusMinutes, 180, 25),
    shortMinutes: boundedNumber(data.shortMinutes, 180, 5),
    longMinutes: boundedNumber(data.longMinutes, 180, 15),
    showDigital: data.showDigital !== false,
    theme: themes.find((theme) => theme.id === data.theme)?.id ?? defaultThemes[id],
    signal: signals.find((signal) => signal.id === data.signal)?.id ?? "silent",
    autoBreaks: data.autoBreaks === true,
    autoFocus: data.autoFocus === true,
  };
}

function preferencesStore(id: ToolId) {
  const key = `rv_tool_preferences_v1:${id}`;
  const listeners = new Set<() => void>();
  let memory = "";

  return {
    subscribe(listener: () => void) {
      const onStorage = (event: StorageEvent) => {
        if (event.key === key || event.key === null) listener();
      };
      listeners.add(listener);
      window.addEventListener("storage", onStorage);
      return () => {
        window.removeEventListener("storage", onStorage);
        listeners.delete(listener);
      };
    },
    getSnapshot() {
      try { return localStorage.getItem(key) ?? memory; } catch { return memory; }
    },
    getServerSnapshot: () => "",
    save(values: Partial<Preferences>) {
      const next = { ...readPreferences(this.getSnapshot(), id), ...values };
      memory = JSON.stringify(next);
      try { localStorage.setItem(key, memory); } catch { /* Keep preferences for this tab. */ }
      for (const listener of listeners) listener();
    },
  };
}

export function usePreferences(id: ToolId) {
  const store = useMemo(() => preferencesStore(id), [id]);
  const raw = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
  const preferences = useMemo(() => readPreferences(raw, id), [raw, id]);
  return { preferences, save: (values: Partial<Preferences>) => store.save(values) };
}
