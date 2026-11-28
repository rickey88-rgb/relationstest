
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MINUTE, remainingAt, type Session } from "./countdown";
import type { VoicePreferences } from "./preferences";
import {
  checkpointCrossed, encouragement, FRESH_SPEECH_MS, remainingMessage, transitionMessage, voiceCheckpoints, type VoiceSample,
} from "./voiceMessages";

const previewMessage = "Så här låter röststödet. Det är en minut och trettio sekunder kvar.";
const playbackUnavailable = "Rösten kunde inte spelas upp. Prova att provlyssna igen eller välja en annan svensk röst.";
const PREVIEW_START_TIMEOUT = 5_000;
const PLAYBACK_TIMEOUT = 22_000;
const MIN_PROGRESS_GAP = 25_000;

export function voiceId(voice: SpeechSynthesisVoice) {
  return [voice.voiceURI, voice.lang, voice.name, voice.localService ? "local" : "remote"].join("|");
}

function synthesis() {
  try {
    return typeof window !== "undefined" && typeof window.SpeechSynthesisUtterance === "function"
      ? window.speechSynthesis ?? null : null;
  } catch { return null; }
}

function availableSwedishVoices(engine: SpeechSynthesis | null) {
  try {
    const swedish = (engine?.getVoices() ?? []).filter((voice) => /^sv(?:$|[-_])/i.test(voice.lang));
    swedish.sort((a, b) => Number(b.localService) - Number(a.localService) || Number(b.default) - Number(a.default));
    return [...new Map(swedish.map((voice) => [voiceId(voice), voice])).values()];
  } catch { return []; }
}

type Playback = { utterance: SpeechSynthesisUtterance; preview: boolean; timeout: number };
export type CountdownVoice = {
  started: (session: Session, now: number, resumed: boolean) => void;
  progress: (session: Session, now: number) => void;
  finished: (session: Session, next: Session, now: number) => void;
  stop: () => void;
};

function sampleAt(session: Session, now: number): VoiceSample {
  return { now, elapsed: session.totalMs - remainingAt(session, now) };
}

export default function useTimerVoice(options: VoicePreferences) {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[] | null>(null);
  const [error, setError] = useState("");
  const [previewing, setPreviewing] = useState(false);
  const active = useRef<Playback | null>(null);
  const sample = useRef<VoiceSample | null>(null);
  const lastProgressSpeech = useRef(-Infinity);
  const heard = useRef(new Set<string>());
  const selected = useMemo(() => voices?.find((voice) => voiceId(voice) === options.voiceId) ?? voices?.[0], [voices, options.voiceId]);

  const cancelPlayback = useCallback((updatePreview: boolean) => {
    const playing = active.current;
    if (!playing) return;
    active.current = null;
    window.clearTimeout(playing.timeout);
    try { synthesis()?.cancel(); } catch { /* A disabled speech engine must not affect the timer. */ }
    if (playing.preview && updatePreview) setPreviewing(false);
  }, []);

  const stop = useCallback(() => {
    sample.current = null;
    cancelPlayback(true);
  }, [cancelPlayback]);

  useEffect(() => {
    const engine = synthesis();
    const refresh = () => setVoices(availableSwedishVoices(engine));
    const initial = window.setTimeout(refresh, 0);
    const late = window.setTimeout(refresh, 1200);
    engine?.addEventListener?.("voiceschanged", refresh);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", stop);
    document.addEventListener("freeze", stop);
    window.addEventListener("pagehide", stop);
    return () => {
      window.clearTimeout(initial);
      window.clearTimeout(late);
      engine?.removeEventListener?.("voiceschanged", refresh);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", stop);
      document.removeEventListener("freeze", stop);
      window.removeEventListener("pagehide", stop);
      cancelPlayback(false);
    };
  }, [cancelPlayback, stop]);

  // Also cancel an utterance if another tab changes the shared voice settings.
  useEffect(() => () => stop(), [options, stop]);

  const speak = useCallback((text: string, preview = false) => {
    const engine = synthesis();
    if (!engine || !selected || !text || active.current || document.visibilityState !== "visible") return false;
    if (!options.volume) {
      if (preview) setError("Höj röstvolymen för att provlyssna.");
      return false;
    }

    try {
      if (engine.speaking || engine.pending || engine.paused) return false;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.voice = selected;
      utterance.lang = selected.lang;
      utterance.volume = options.volume;
      utterance.rate = options.rate;
      const requestedAt = Date.now();
      const startWindow = preview ? PREVIEW_START_TIMEOUT : FRESH_SPEECH_MS;

      function fail() {
        if (active.current?.utterance !== utterance) return;
        cancelPlayback(true);
        setError(playbackUnavailable);
      }

      utterance.onstart = () => {
        const playing = active.current;
        if (playing?.utterance !== utterance) return;
        if (document.visibilityState !== "visible" || Date.now() - requestedAt > startWindow) {
          cancelPlayback(true);
          return;
        }
        window.clearTimeout(playing.timeout);
        playing.timeout = window.setTimeout(fail, PLAYBACK_TIMEOUT);
        setError("");
      };
      utterance.onend = () => {
        const playing = active.current;
        if (playing?.utterance !== utterance) return;
        window.clearTimeout(playing.timeout);
        active.current = null;
        if (preview) setPreviewing(false);
      };
      utterance.onerror = (event) => {
        if (active.current?.utterance !== utterance) return;
        cancelPlayback(true);
        if (event.error !== "canceled" && event.error !== "interrupted") setError(playbackUnavailable);
      };

      active.current = { utterance, preview, timeout: window.setTimeout(fail, startWindow) };
      if (preview) setPreviewing(true);
      engine.speak(utterance);
      return true;
    } catch {
      cancelPlayback(true);
      setError(playbackUnavailable);
      return false;
    }
  }, [cancelPlayback, options.rate, options.volume, selected]);

  const started = useCallback((session: Session, now: number, resumed: boolean) => {
    sample.current = sampleAt(session, now);
    if (resumed) return;
    lastProgressSpeech.current = -Infinity;
    if (options.enabled && options.announceTime && !error && session.totalMs >= 2 * MINUTE) {
      if (speak(remainingMessage(session.totalMs, session.phase))) lastProgressSpeech.current = now;
    }
  }, [options.enabled, options.announceTime, error, speak]);

  const progress = useCallback((session: Session, now: number) => {
    const current = sampleAt(session, now);
    const previous = sample.current;
    sample.current = current;
    if (!options.enabled || error || !selected || !(options.announceTime || options.encourage) || now - lastProgressSpeech.current < MIN_PROGRESS_GAP) return;
    const index = checkpointCrossed(voiceCheckpoints(session.totalMs, options.frequency), previous, current);
    if (index < 0) return;

    const time = options.announceTime ? remainingMessage(remainingAt(session, now), session.phase) : "";
    const comment = options.encourage && (!options.announceTime || index % 2 === 0) ? encouragement(session.phase, heard.current) : "";
    if (speak([time, comment].filter(Boolean).join(" "))) {
      lastProgressSpeech.current = now;
      if (comment) heard.current.add(comment);
    }
  }, [options.enabled, options.announceTime, options.encourage, options.frequency, error, selected, speak]);

  const finished = useCallback((session: Session, next: Session, now: number) => {
    const previous = sample.current;
    sample.current = next.clock.status === "running" ? sampleAt(next, now) : null;
    lastProgressSpeech.current = -Infinity;
    if (!options.enabled || !options.announceTime || error || !previous || session.clock.status !== "running") return;
    if (now < previous.now || now - previous.now > FRESH_SPEECH_MS || now - session.clock.deadline > FRESH_SPEECH_MS) return;
    speak(transitionMessage(session.phase, next));
  }, [options.enabled, options.announceTime, error, speak]);

  function testVoice() {
    if (previewing) {
      cancelPlayback(true);
      return;
    }
    cancelPlayback(true);
    setError("");
    speak(previewMessage, true);
  }

  function changeSettings() {
    stop();
    setError("");
  }

  const countdown: CountdownVoice = { started, progress, finished, stop };
  return { countdown, voices, selected, error, previewing, testVoice, changeSettings };
}
