
"use client";

import type { VoicePreferences } from "../_lib/preferences";
import { voiceFrequencies } from "../_lib/voiceMessages";
import { voiceId } from "../_lib/useTimerVoice";
import styles from "../tools.module.css";

type VoiceSettingsProps = {
  options: VoicePreferences;
  voices: SpeechSynthesisVoice[] | null;
  selected?: SpeechSynthesisVoice;
  previewing: boolean;
  error: string;
  onChange: (values: Partial<VoicePreferences>) => void;
  onPreview: () => void;
};

const missingVoice = "Ingen svensk röst hittades. Timern fungerar fortfarande med sin vanliga visning och valda ljudsignal.";
const swedishNumber = new Intl.NumberFormat("sv-SE", { minimumFractionDigits: 1, maximumFractionDigits: 2 });

export default function VoiceSettings({ options, voices, selected, previewing, error, onChange, onPreview }: VoiceSettingsProps) {
  const voiceMissing = voices !== null && voices.length === 0;
  const notice = error || (voiceMissing ? missingVoice : "");

  return (
    <div className={styles.voiceSettings}>
      <details className={styles.settings}>
        <summary>
          <span>Röststöd</span>
          <span className={styles.settingState}>{options.enabled ? "På" : "Av"}</span>
        </summary>
        <div className={styles.settingsFields}>
          <label className={styles.toggle}>
            <input type="checkbox" checked={options.enabled} onChange={(event) => onChange({ enabled: event.currentTarget.checked })} />
            Aktivera svenskt röststöd
          </label>
          <fieldset className={styles.voiceMessages}>
            <legend>Vad vill du höra?</legend>
            <label className={styles.toggle}>
              <input type="checkbox" checked={options.announceTime} onChange={(event) => onChange({ announceTime: event.currentTarget.checked })} />
              Återstående tid och avslut
            </label>
            <label className={styles.toggle}>
              <input type="checkbox" checked={options.encourage} onChange={(event) => onChange({ encourage: event.currentTarget.checked })} />
              Uppmuntrande kommentarer
            </label>
          </fieldset>
          <label className={styles.field}>Meddelandefrekvens
            <select value={options.frequency} onChange={(event) => onChange({ frequency: event.currentTarget.value as VoicePreferences["frequency"] })}>
              {voiceFrequencies.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
            </select>
          </label>
          <label className={styles.field}>Svensk röst
            <select value={selected && options.voiceId === voiceId(selected) ? options.voiceId : ""} disabled={!selected}
              aria-describedby="timer-voice-privacy" onChange={(event) => onChange({ voiceId: event.currentTarget.value })}>
              <option value="">{voices === null ? "Letar efter svenska röster…" : selected ? "Automatiskt (lokal om möjlig)" : "Ingen svensk röst tillgänglig"}</option>
              {voices?.map((voice) => (
                <option key={voiceId(voice)} value={voiceId(voice)}>{voice.name} ({voice.localService ? "lokal" : "via nätet"})</option>
              ))}
            </select>
          </label>
          <p id="timer-voice-privacy" className={styles.voiceHelp}>
            {selected && !selected.localService ? "Den valda webbläsarrösten kan använda nätet. " : ""}
            Aktivitetsnamnet sparas bara i den här webbläsaren.
          </p>
          <div className={styles.voiceSliders}>
            <label className={styles.slider}>
              <span>Röstvolym <span aria-hidden="true">{Math.round(options.volume * 100)} %</span></span>
              <input type="range" min="0" max="1" step=".05" value={options.volume} aria-valuetext={`${Math.round(options.volume * 100)} procent`}
                onChange={(event) => onChange({ volume: Number(event.currentTarget.value) })} />
            </label>
            <label className={styles.slider}>
              <span>Talhastighet <span aria-hidden="true">{swedishNumber.format(options.rate)}×</span></span>
              <input type="range" min=".7" max="1.3" step=".05" value={options.rate} aria-valuetext={`${swedishNumber.format(options.rate)} gånger normal hastighet`}
                onChange={(event) => onChange({ rate: Number(event.currentTarget.value) })} />
            </label>
          </div>
          <button type="button" className={styles.button} onClick={onPreview} disabled={!selected}>
            {previewing ? "Stoppa provlyssning" : "Prova rösten"}
          </button>
          {!options.enabled && notice && <p role="status" className={styles.voiceHelp}>{notice}</p>}
        </div>
      </details>
      <p role="status" className={options.enabled && notice ? styles.voiceFallback : styles.srOnly}>{options.enabled && notice}</p>
    </div>
  );
}
