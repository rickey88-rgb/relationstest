
"use client";

import { useRef, useState, type FormEvent } from "react";
import type { TimerKind, TimerId } from "../_lib/catalog";
import { describeTime, formatTime, MAX_SECONDS, phaseNames } from "../_lib/countdown";
import { MAX_ACTIVITY_NAME, signals, themes, usePreferences, useVoicePreferences, type Preferences, type Signal, type VoicePreferences } from "../_lib/preferences";
import useCountdown from "../_lib/useCountdown";
import useFullscreen from "../_lib/useFullscreen";
import useTimerAudio from "../_lib/useTimerAudio";
import useTimerVoice from "../_lib/useTimerVoice";
import ToolGraphic from "./ToolGraphic";
import VoiceSettings from "./VoiceSettings";
import styles from "../tools.module.css";

const minutePresets = [5, 10, 15, 20, 30, 45, 60];
const focusPresets = [[10, 3], [15, 5], [25, 5]] as const;
const activityExamples: Record<TimerKind, string> = { dial: "Städa köket", segments: "Läxläsning", focus: "Skriv klart uppgiften" };
const statusText = { ready: "Redo att starta", running: "Pågår", paused: "Pausad", complete: "Klar" };
const actionText = { ready: "Starta", running: "Pausa", paused: "Fortsätt", complete: "Starta igen" };

export default function TimerPanel({ id, kind }: { id: TimerId; kind: TimerKind }) {
  const { preferences, save } = usePreferences(id);
  const audio = useTimerAudio();
  const { preferences: voiceOptions, save: saveVoice } = useVoicePreferences();
  const voice = useTimerVoice(voiceOptions);
  const timer = useCountdown(id, preferences, audio, voice.countdown);
  const panel = useRef<HTMLElement>(null);
  const fullscreenButton = useRef<HTMLButtonElement>(null);
  const { mode, toggle: toggleFullscreen } = useFullscreen(panel, fullscreenButton);
  const [signalMessage, setSignalMessage] = useState("");
  const { session, remaining } = timer;
  const { status } = session.clock;
  const isBreak = Boolean(session.phase && session.phase !== "focus");

  function changeInterval(values: Partial<Preferences>) {
    timer.configure({ ...preferences, ...values });
    save(values);
  }

  function changeVoice(values: Partial<VoicePreferences>) {
    voice.changeSettings();
    saveVoice(values);
  }

  async function previewSignal() {
    const signal = preferences.signal;
    setSignalMessage("");
    const unlocked = await audio.unlock(signal);
    if (!unlocked || !audio.play(signal)) setSignalMessage("Webbläsaren kunde inte spela upp signalen.");
  }

  return (
    <section ref={panel} className={styles.timerPanel} data-kind={kind} data-theme={preferences.theme} data-screen={mode}
      aria-labelledby="timer-heading" role={mode === "window" ? "dialog" : undefined} aria-modal={mode === "window" || undefined}>
      <div className={styles.stage}>
        <div className={styles.stageHeader}>
          <div>
            <h2 id="timer-heading">{session.phase ? phaseNames[session.phase] : "Nedräkning"}</h2>
            <p className={styles.stageStatus}>{statusText[status]}</p>
          </div>
          <button ref={fullscreenButton} type="button" className={styles.fullscreen} onClick={() => void toggleFullscreen()}>
            <span className={styles.fullscreenIcon} aria-hidden="true" />
            {mode === "off" ? "Helskärm" : "Avsluta helskärm"}
          </button>
        </div>

        <label className={styles.activityField}>
          <span>Aktivitet <span>(valfritt)</span></span>
          <input type="text" value={preferences.activityName} maxLength={MAX_ACTIVITY_NAME}
            placeholder={activityExamples[kind]} autoComplete="off" spellCheck={false}
            onChange={(event) => save({ activityName: event.currentTarget.value })} />
        </label>

        <div className={styles.stageVisual} data-kind={kind}>
          <ToolGraphic kind={kind} progress={remaining / session.totalMs} />
          <div className={preferences.showDigital ? styles.time : styles.srOnly} role="timer" aria-live="off">
            <span aria-hidden="true">{formatTime(remaining)}</span>
            <span className={styles.srOnly}>{describeTime(remaining)} kvar</span>
          </div>
        </div>

        <div className={styles.stageActions}>
          <button type="button" className={`${styles.button} ${styles.primary}`} onClick={timer.toggle}>{actionText[status]}</button>
          <button type="button" className={styles.button} onClick={timer.reset}>Återställ</button>
        </div>
        {isBreak && <div className={styles.breakActions}>
          <button className={styles.button} onClick={timer.addMinute} type="button">Lägg till 1 minut</button>
          <button className={styles.button} onClick={timer.skipBreak} type="button">Hoppa över pausen</button>
        </div>}
        <p role="status" className={styles.timerNotice}>{timer.notice}</p>
      </div>

      <div className={styles.controlPane}>
        {session.phase ? (
          <FocusChoices options={preferences} completed={session.completedFocus} onChange={changeInterval} />
        ) : (
          <DurationChoices seconds={preferences.durationSeconds} onChange={(durationSeconds) => changeInterval({ durationSeconds })} />
        )}

        <VoiceSettings options={voiceOptions} voices={voice.voices} selected={voice.selected} error={voice.error}
          previewing={voice.previewing} onChange={changeVoice} onPreview={voice.testVoice} />

        <details className={styles.settings}>
          <summary>Inställningar</summary>
          <div className={styles.settingsFields}>
            <label className={styles.toggle}>
              <input type="checkbox" checked={preferences.showDigital} onChange={(event) => save({ showDigital: event.currentTarget.checked })} />
              Visa digital tid
            </label>
            <label className={styles.field}>Färgtema
              <select value={preferences.theme} onChange={(event) => save({ theme: event.currentTarget.value as Preferences["theme"] })}>
                {themes.map((theme) => <option key={theme.id} value={theme.id}>{theme.name}</option>)}
              </select>
            </label>
            <label className={styles.field}>Ljud vid avslut
              <select value={preferences.signal} onChange={(event) => {
                const signal = event.currentTarget.value as Signal;
                setSignalMessage("");
                save({ signal });
                void audio.unlock(signal);
              }}>
                {signals.map((signal) => <option key={signal.id} value={signal.id}>{signal.name}</option>)}
              </select>
            </label>
            {preferences.signal !== "silent" && <button type="button" className={styles.button} onClick={() => void previewSignal()}>Prova ljudet</button>}
            <p role="status" className={signalMessage ? styles.feedback : styles.srOnly}>{signalMessage}</p>
            {session.phase && <fieldset className={styles.autoSettings}>
              <legend>Automatiska övergångar</legend>
              <label className={styles.toggle}>
                <input type="checkbox" checked={preferences.autoBreaks} onChange={(event) => save({ autoBreaks: event.currentTarget.checked })} />
                Starta pauser automatiskt
              </label>
              <label className={styles.toggle}>
                <input type="checkbox" checked={preferences.autoFocus} onChange={(event) => save({ autoFocus: event.currentTarget.checked })} />
                Starta fokuspass automatiskt
              </label>
            </fieldset>}
          </div>
        </details>
      </div>
    </section>
  );
}

function DurationChoices({ seconds, onChange }: { seconds: number; onChange: (seconds: number) => void }) {
  const [error, setError] = useState("");
  const [draft, setDraft] = useState<{ minutes: string; seconds: string } | null>(null);
  const values = draft ?? { minutes: String(Math.floor(seconds / 60)), seconds: String(seconds % 60) };

  function choose(next: number) {
    setDraft(null);
    setError("");
    onChange(next);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const total = Number(values.minutes) * 60 + Number(values.seconds);
    if (!Number.isInteger(total) || total < 1 || total > MAX_SECONDS) {
      setError("Välj en tid mellan 1 sekund och 24 timmar.");
      return;
    }
    choose(total);
  }

  return (
    <>
      <fieldset className={styles.choices}>
        <legend>Välj tid</legend>
        <div className={styles.presets}>
          {minutePresets.map((minutes) => <button key={minutes} type="button" className={styles.button} aria-pressed={seconds === minutes * 60}
            onClick={() => choose(minutes * 60)}>{minutes} min</button>)}
        </div>
      </fieldset>

      <details className={styles.settings}>
        <summary>Egen tid</summary>
        <form onSubmit={submit} className={styles.settingsFields}>
          <div className={styles.fields}>
            <label className={styles.field}>Minuter
              <input type="number" min="0" max={MAX_SECONDS / 60} inputMode="numeric" value={values.minutes}
                onChange={(event) => setDraft({ ...values, minutes: event.currentTarget.value })} />
            </label>
            <label className={styles.field}>Sekunder
              <input type="number" min="0" max="59" inputMode="numeric" value={values.seconds}
                onChange={(event) => setDraft({ ...values, seconds: event.currentTarget.value })} />
            </label>
          </div>
          <button type="submit" className={styles.button}>Använd tiden</button>
          <p role="status" className={error ? styles.feedback : styles.srOnly}>{error}</p>
        </form>
      </details>
    </>
  );
}

const scheduleFields = [
  { key: "focusMinutes", label: "Fokus (min)" },
  { key: "shortMinutes", label: "Kort paus (min)" },
  { key: "longMinutes", label: "Lång paus (min)" },
] as const;

function FocusChoices({ options, completed, onChange }: {
  options: Preferences; completed: number; onChange: (values: Partial<Preferences>) => void;
}) {
  const [draft, setDraft] = useState<Partial<Record<typeof scheduleFields[number]["key"], string>>>({});

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    onChange({
      focusMinutes: Number(data.get("focusMinutes")),
      shortMinutes: Number(data.get("shortMinutes")),
      longMinutes: Number(data.get("longMinutes")),
    });
    setDraft({});
  }

  return (
    <>
      <p className={styles.focusCount}>Avslutade fokuspass <strong>{completed}</strong></p>
      <fieldset className={styles.choices}>
        <legend>Fokus och kort paus</legend>
        <div className={styles.presets}>
          {focusPresets.map(([focusMinutes, shortMinutes]) => (
            <button key={focusMinutes} type="button" className={styles.button}
              aria-label={`${focusMinutes} / ${shortMinutes} min, fokus och kort paus`}
              aria-pressed={options.focusMinutes === focusMinutes && options.shortMinutes === shortMinutes}
              onClick={() => { setDraft({}); onChange({ focusMinutes, shortMinutes }); }}>
              {focusMinutes} / {shortMinutes} min
            </button>
          ))}
        </div>
      </fieldset>

      <details className={styles.settings}>
        <summary>Anpassa tider</summary>
        <form onSubmit={submit} className={styles.settingsFields}>
          <div className={styles.focusFields}>
            {scheduleFields.map(({ key, label }) => (
              <label key={key} className={styles.field}>{label}
                <input type="number" name={key} required min="1" max="180" inputMode="numeric"
                  value={draft[key] ?? options[key]} onChange={(event) => setDraft({ ...draft, [key]: event.currentTarget.value })} />
              </label>
            ))}
          </div>
          <p>Lång paus efter vart fjärde fokuspass.</p>
          <button type="submit" className={styles.button}>Använd tiderna</button>
        </form>
      </details>
    </>
  );
}
