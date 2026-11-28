
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { trackEvent } from "../../_analytics/analytics";
import type { ToolId } from "./catalog";
import {
  extendBreak, finish, millisecondsFor, pause, phaseNames, ready, remainingAt, SECOND, start,
  type Session,
} from "./countdown";
import type { Preferences, Signal } from "./preferences";
import useWakeLock from "./useWakeLock";

type Snapshot = { session: Session; now: number };
type AudioControls = { play: (signal: Signal) => boolean; unlock: (signal: Signal) => Promise<boolean> };

function initial(id: ToolId, options: Preferences) {
  return id === "pomodoro-timer"
    ? ready(millisecondsFor("focus", options), "focus")
    : ready(options.durationSeconds * SECOND);
}

export default function useCountdown(id: ToolId, options: Preferences, { play, unlock }: AudioControls) {
  const latest = useRef<Snapshot | null>(null);
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [notice, setNotice] = useState("");
  const session = snapshot?.session ?? initial(id, options);
  const running = session.clock.status === "running";

  const write = useCallback((session: Session, now: number) => {
    latest.current = { session, now };
    setSnapshot(latest.current);
    return session;
  }, []);

  const reconcile = useCallback((now: number) => {
    const current = latest.current?.session ?? initial(id, options);
    if (current.clock.status !== "running") return current;
    if (remainingAt(current, now) > 0) return write(current, now);

    const next = finish(current, options, now);
    const message = current.phase === "focus" ? "Fokuspasset är klart."
      : current.phase ? "Pausen är slut." : "Tiden är slut.";
    setNotice(next.phase ? `${message} ${phaseNames[next.phase]} ${next.clock.status === "running" ? "pågår." : "är redo."}` : message);
    play(options.signal);
    trackEvent("tool_complete", { tool_id: id });
    if (next.clock.status === "running") trackEvent("tool_start", { tool_id: id });
    return write(next, now);
  }, [id, options, play, write]);

  useEffect(() => {
    if (!running) return;
    const tick = () => {
      if (latest.current?.session.clock.status === "running") reconcile(Date.now());
    };
    const interval = window.setInterval(tick, 150);
    document.addEventListener("visibilitychange", tick);
    window.addEventListener("pageshow", tick);
    window.addEventListener("focus", tick);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", tick);
      window.removeEventListener("pageshow", tick);
      window.removeEventListener("focus", tick);
    };
  }, [running, reconcile]);

  useWakeLock(running);

  function toggle() {
    const now = Date.now();
    const current = latest.current?.session ?? initial(id, options);
    if (current.clock.status === "running") {
      if (remainingAt(current, now) > 0) {
        setNotice("");
        write(pause(current, now), now);
      } else {
        reconcile(now);
      }
      return;
    }

    void unlock(options.signal);
    setNotice("");
    if (current.clock.status !== "paused") trackEvent("tool_start", { tool_id: id });
    write(start(current, now), now);
  }

  function reset() {
    const now = Date.now();
    const current = reconcile(now);
    setNotice("");
    write(current.phase
      ? ready(millisecondsFor(current.phase, options), current.phase, current.completedFocus)
      : initial(id, options), now);
  }

  function configure(nextOptions: Preferences) {
    const now = Date.now();
    const current = reconcile(now);
    const next = initial(id, nextOptions);
    setNotice("Tiden har ändrats.");
    write({ ...next, completedFocus: current.completedFocus }, now);
  }

  function skipBreak() {
    const now = Date.now();
    const current = reconcile(now);
    if (!current.phase || current.phase === "focus") return;
    setNotice("Pausen hoppades över. Fokus är redo.");
    write(ready(millisecondsFor("focus", options), "focus", current.completedFocus), now);
  }

  function addMinute() {
    const now = Date.now();
    const current = reconcile(now);
    if (!current.phase || current.phase === "focus") return;
    setNotice("Pausen förlängdes med en minut.");
    write(extendBreak(current), now);
  }

  return { session, remaining: remainingAt(session, snapshot?.now ?? 0), notice, toggle, reset, configure, skipBreak, addMinute };
}
