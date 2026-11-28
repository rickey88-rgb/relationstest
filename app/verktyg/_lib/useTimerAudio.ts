
"use client";

import { useCallback, useEffect, useRef } from "react";
import type { Signal } from "./preferences";

export default function useTimerAudio() {
  const audio = useRef<AudioContext | null>(null);

  const unlock = useCallback(async (signal: Signal) => {
    if (signal === "silent") return false;
    try {
      const Audio = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Audio) return false;
      const context = audio.current ?? new Audio();
      audio.current = context;
      if (context.state !== "running") await context.resume();
      return context.state === "running";
    } catch { return false; }
  }, []);

  const play = useCallback((signal: Signal) => {
    const context = audio.current;
    if (signal === "silent" || context?.state !== "running") return false;
    try {
      const frequencies = signal === "double" ? [523.25, 659.25] : [523.25];
      frequencies.forEach((frequency, index) => {
        const start = context.currentTime + index * .23;
        const oscillator = context.createOscillator();
        const envelope = context.createGain();
        oscillator.type = "sine";
        oscillator.frequency.value = frequency;
        envelope.gain.setValueAtTime(.001, start);
        envelope.gain.exponentialRampToValueAtTime(.12, start + .055);
        envelope.gain.exponentialRampToValueAtTime(.001, start + .32);
        oscillator.connect(envelope).connect(context.destination);
        oscillator.onended = () => { oscillator.disconnect(); envelope.disconnect(); };
        oscillator.start(start);
        oscillator.stop(start + .33);
      });
      return true;
    } catch { return false; }
  }, []);

  useEffect(() => () => {
    const context = audio.current;
    audio.current = null;
    if (context && context.state !== "closed") void context.close().catch(() => {});
  }, []);

  return { unlock, play };
}
