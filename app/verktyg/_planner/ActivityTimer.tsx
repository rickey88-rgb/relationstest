"use client";

import { useEffect, useRef, useState } from "react";
import { trackEvent } from "../../_analytics/analytics";
import type { PlannerId } from "../_lib/catalog";
import { describeTime, formatTime } from "../_lib/countdown";
import { usePreferences, useVoicePreferences } from "../_lib/preferences";
import useCountdown from "../_lib/useCountdown";
import useTimerAudio from "../_lib/useTimerAudio";
import useTimerVoice from "../_lib/useTimerVoice";
import type { Activity } from "./model";
import styles from "./planner.module.css";

export function useActivityTimer(id: PlannerId) {
  const [item, setItem] = useState<Activity | null>(null);
  const { preferences } = usePreferences("visuell-timer");
  const { preferences: voiceOptions, save: saveVoice } = useVoicePreferences();
  const voice = useTimerVoice(voiceOptions);
  const audio = useTimerAudio();
  const countdown = useCountdown("visuell-timer", preferences, audio, voice.countdown);

  function start(item: Activity) {
    setItem(item);
    countdown.startInterval((item.minutes ?? 5) * 60);
    trackEvent("tool_schedule_timer_start", { tool_id: id });
  }

  function close() {
    countdown.stopInterval();
    setItem(null);
  }

  function pause() {
    if (item && countdown.session.clock.status === "running") countdown.toggle();
  }

  function toggleVoice(enabled: boolean) {
    voice.changeSettings();
    saveVoice({ enabled });
  }

  return { item, countdown, start, close, pause, toggleVoice, voiceOptions, voices: voice.voices, speechProblem: voice.error };
}

export function ActivityTimer({ timer }: { timer: ReturnType<typeof useActivityTimer> }) {
  const [style, setStyle] = useState<"dial" | "segments">("dial");
  const ref = useRef<HTMLElement>(null);
  const { countdown, item } = timer;
  const activityId = item?.id;
  useEffect(() => {
    if (activityId) ref.current?.scrollIntoView({ block: "nearest" });
  }, [activityId]);

  if (!item) return null;
  const running = countdown.session.clock.status === "running";
  const done = countdown.session.clock.status === "complete";
  const ratio = countdown.remaining / countdown.session.totalMs;

  return <aside className={styles.activityTimer} ref={ref} aria-labelledby="schedule-timer-heading">
    <div className={styles.timerHead}>
      <div><p>Timer för aktivitet</p><h3 id="schedule-timer-heading">{item.title}</h3></div>
      <button type="button" className={styles.button} onClick={timer.close}>Stäng timer</button>
    </div>
    <div className={styles.timerBody}>
      {style === "dial"
        ? <span className={styles.timerDial} style={{ background: `conic-gradient(#32736c ${ratio * 100}%, #ecf5f2 0)` }} aria-hidden="true" />
        : <span className={styles.timerSegments} aria-hidden="true">{Array.from({ length: 10 }, (_, i) => <span key={i} data-lit={i < Math.ceil(ratio * 10)} />)}</span>}
      <div role="timer" aria-live="off" className={styles.timerTime}>
        <span aria-hidden="true">{formatTime(countdown.remaining)}</span><span className={styles.sr}>{describeTime(countdown.remaining)} kvar</span>
      </div>
      <button type="button" className={`${styles.button} ${styles.primary}`}
        onClick={done ? () => timer.start(item) : countdown.toggle}>{done ? "Starta om" : running ? "Pausa timer" : "Fortsätt timer"}</button>
    </div>
    <div className={styles.timerPrefs}>
      <label className={styles.inlineSelect}>Visning
        <select value={style} onChange={(event) => setStyle(event.target.value as typeof style)}><option value="dial">Visuell timer</option><option value="segments">Timstock</option></select>
      </label>
      <label className={styles.check}><input type="checkbox" checked={timer.voiceOptions.enabled} onChange={(event) => timer.toggleVoice(event.target.checked)} />Svenskt röststöd</label>
    </div>
    <p role="status" className={styles.timerNotice}>{countdown.notice || timer.speechProblem || (timer.voiceOptions.enabled && timer.voices?.length === 0 ? "Ingen svensk röst tillgänglig." : "")}</p>
  </aside>;
}
