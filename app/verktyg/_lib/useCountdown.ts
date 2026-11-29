
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { trackEvent } from "../../_analytics/analytics";
import type { TimerId } from "./catalog";
import {
  extendBreak, finish, millisecondsFor, pause, phaseNames, ready, remainingAt, SECOND, start,
  type Session,
} from "./countdown";
import type { Preferences, Signal } from "./preferences";
import type { CountdownVoice } from "./useTimerVoice";
import useWakeLock from "./useWakeLock";

type Snapshot = { session: Session; now: number };
type AudioControls = { play: (signal: Signal) => boolean; unlock: (signal: Signal) => Promise<boolean> };

function initial(id: TimerId, options: Preferences) {
  return id === "pomodoro-timer"
    ? ready(millisecondsFor("focus", options), "focus")
    : ready(options.durationSeconds * SECOND);
}

export default function useCountdown(id: TimerId, options: Preferences, { play, unlock }: AudioControls, voice: CountdownVoice) {
  const { started, progress, finished, stop } = voice;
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

  const reconcile = useCallback((now: number, narrate = true) => {
    const current = latest.current?.session ?? initial(id, options);
    if (current.clock.status !== "running") return current;
    if (remainingAt(current, now) > 0) {
      if (narrate) progress(current, now);
      return write(current, now);
    }

    const next = finish(current, options, now);
    const message = current.phase === "focus" ? "Fokuspasset är klart."
      : current.phase ? "Pausen är slut." : "Tiden är slut.";
    setNotice(next.phase ? `${message} ${phaseNames[next.phase]} ${next.clock.status === "running" ? "pågår." : "är redo."}` : message);
    play(options.signal);
    if (narrate) finished(current, next, now);
    trackEvent("tool_complete", { tool_id: id });
    if (next.clock.status === "running") trackEvent("tool_start", { tool_id: id });
    return write(next, now);
  }, [id, options, play, progress, finished, write]);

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
      stop();
      if (remainingAt(current, now) > 0) {
        setNotice("");
        write(pause(current, now), now);
      } else {
        reconcile(now, false);
      }
      return;
    }

    void unlock(options.signal);
    setNotice("");
    const resumed = current.clock.status === "paused";
    if (!resumed) trackEvent("tool_start", { tool_id: id });
    const next = write(start(current, now), now);
    started(next, now, resumed);
  }

  function reset() {
    stop();
    const now = Date.now();
    const current = reconcile(now, false);
    setNotice("");
    write(current.phase
      ? ready(millisecondsFor(current.phase, options), current.phase, current.completedFocus)
      : initial(id, options), now);
  }

  function configure(nextOptions: Preferences) {
    stop();
    const now = Date.now();
    const current = reconcile(now, false);
    const next = initial(id, nextOptions);
    setNotice("Tiden har ändrats.");
    write({ ...next, completedFocus: current.completedFocus }, now);
  }

  function skipBreak() {
    stop();
    const now = Date.now();
    const current = reconcile(now, false);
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

  function startInterval(seconds: number) {
    stop();
    const now = Date.now();
    void unlock(options.signal);
    setNotice("");
    const next = write(start(ready(seconds * SECOND), now), now);
    started(next, now, false);
  }

  function stopInterval() {
    stop();
    setNotice("");
    write(initial(id, options), Date.now());
  }

  return { session, remaining: remainingAt(session, snapshot?.now ?? 0), notice, toggle, reset, configure, skipBreak, addMinute, startInterval, stopInterval };
}
