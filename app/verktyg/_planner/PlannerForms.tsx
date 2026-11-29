"use client";

import { useState, type FormEvent } from "react";
import ActivityIcon from "./ActivityIcon";
import PlannerDialog from "./PlannerDialog";
import { ambitions, cleaningSchedule, defaultCleaning, rooms, type CleaningOptions, type Room } from "./cleaning";
import {
  activity, activityIcons, colors, days, MAX_MINUTES, NOTE_LENGTH, parts, SCHEDULE_NOTE_LENGTH, TITLE_LENGTH, usesDays,
  type Activity, type Color, type Day, type Icon, type Part, type Schedule,
} from "./model";
import styles from "./planner.module.css";

function text(data: FormData, key: string) { return (data.get(key) as string | null)?.trim() ?? ""; }

export function DayPicker({ exclude, name = "repeatDay" }: { exclude?: Day; name?: string }) {
  return <div className={styles.checkGrid}>{days.filter(({ id }) => id !== exclude).map(({ id, name: label }) => (
    <label key={id} className={styles.check}><input type="checkbox" name={name} value={id} />{label}</label>
  ))}</div>;
}

export function ActivityForm({ schedule, original, day, part, onClose, onSave }: {
  schedule: Schedule; original?: Activity; day: Day; part: Part; onClose: () => void;
  onSave: (item: Activity, repeat: Day[]) => boolean;
}) {
  const [icon, setIcon] = useState<Icon>(original?.icon ?? "list");
  const [color, setColor] = useState<Color>(original?.color ?? "sage");
  const [error, setError] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const title = text(data, "title");
    if (!title) { setError("Skriv ett namn på aktiviteten."); return; }
    const values = {
      title, note: text(data, "note"), start: text(data, "start"), minutes: text(data, "minutes") ? Number(text(data, "minutes")) : null,
      day: (text(data, "day") || day) as Day, part: (text(data, "part") || part) as Part, icon, color, priority: data.has("priority"),
    };
    const repeat = (data.getAll("repeatDay") as Day[]).filter((candidate) => candidate !== values.day);
    if (!onSave(original ? { ...original, ...values } : activity(values), repeat)) setError("Schemat har plats för högst 240 aktiviteter.");
  }

  return <PlannerDialog title={original ? "Redigera aktivitet" : "Lägg till aktivitet"} onClose={onClose}>
    <form className={styles.form} onSubmit={submit}>
      <label>Aktivitetsnamn<input name="title" autoFocus required maxLength={TITLE_LENGTH} defaultValue={original?.title} placeholder="Till exempel Ät frukost" /></label>
      <div className={styles.fields}>
        <label>Starttid <small>valfritt</small><input name="start" type="time" defaultValue={original?.start} /></label>
        <label>Tidsåtgång i minuter <small>valfritt</small><input name="minutes" type="number" inputMode="numeric" min={1} max={MAX_MINUTES} defaultValue={original?.minutes ?? ""} /></label>
        {usesDays(schedule) && <label>Dag<select name="day" defaultValue={original?.day ?? day}>{days.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}</select></label>}
        {schedule.kind === "week" && <label>Del av dagen<select name="part" defaultValue={original?.part ?? part}>{parts.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}</select></label>}
        <label>Ikon<select value={icon} onChange={(event) => setIcon(event.target.value as Icon)}>{activityIcons.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}</select></label>
        <label>Färg<select value={color} onChange={(event) => setColor(event.target.value as Color)}>{colors.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}</select></label>
      </div>
      <ActivityIcon icon={icon} color={color} />
      <label>Anteckning <small>valfritt</small><textarea name="note" maxLength={NOTE_LENGTH} rows={3} defaultValue={original?.note} /></label>
      {schedule.kind === "day" && <label className={styles.check}><input type="checkbox" name="priority" defaultChecked={original?.priority} />Prioriterad aktivitet</label>}
      {schedule.kind === "week" && <details className={styles.disclosure}>
        <summary>{original ? "Kopiera också till fler dagar" : "Upprepa på fler dagar"}</summary>
        <DayPicker />
      </details>}
      {error && <p role="alert" className={styles.notice}>{error}</p>}
      <button type="submit" className={`${styles.button} ${styles.primary}`}>Spara aktivitet</button>
    </form>
  </PlannerDialog>;
}

export function ScheduleForm({ schedule, onClose, onSave }: { schedule: Schedule; onClose: () => void; onSave: (values: Pick<Schedule, "title" | "goal" | "note" | "appearance">) => void }) {
  return <PlannerDialog title="Namn och anteckningar" onClose={onClose}>
    <form className={styles.form} onSubmit={(event) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      const title = text(data, "title");
      if (!title) { event.currentTarget.querySelector("input")?.focus(); return; }
      onSave({ title, note: text(data, "note"), goal: text(data, "goal"), appearance: data.get("appearance") === "bright" ? "bright" : "calm" });
    }}>
      <label>Schemats namn<input name="title" required maxLength={TITLE_LENGTH} defaultValue={schedule.title} autoFocus /></label>
      {schedule.kind === "week" && <label>Veckomål <small>valfritt</small><textarea name="goal" maxLength={NOTE_LENGTH} defaultValue={schedule.goal} rows={2} /></label>}
      <label>Anteckningar <small>valfritt</small><textarea name="note" maxLength={SCHEDULE_NOTE_LENGTH} defaultValue={schedule.note} rows={4} /></label>
      <label>Utseende<select name="appearance" defaultValue={schedule.appearance}><option value="calm">Lugnt</option><option value="bright">Färgrikt med större ikoner</option></select></label>
      <button type="submit" className={`${styles.button} ${styles.primary}`}>Spara ändringar</button>
    </form>
  </PlannerDialog>;
}

export function CleaningForm({ onCreate, onClose }: { onCreate: (schedule: Schedule) => boolean; onClose: () => void }) {
  const [error, setError] = useState("");
  return <PlannerDialog title="Planera städningen" onClose={onClose}>
    <form className={styles.form} onSubmit={(event) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      const selected = data.getAll("room") as Room[];
      if (!selected.length) { setError("Välj minst ett rum."); return; }
      const options: CleaningOptions = {
        rooms: selected, minutes: Number(data.get("minutes")), energy: data.get("energy") as CleaningOptions["energy"],
        ambition: Number(data.get("ambition")) as CleaningOptions["ambition"], scope: data.get("scope") as CleaningOptions["scope"], breaks: data.has("breaks"),
      };
      const schedule = cleaningSchedule(options);
      if (!schedule.items.length) { setError("Välj lite mer tid så att minst ett moment ryms."); return; }
      if (!onCreate(schedule)) setError("Ditt bibliotek är fullt. Ta bort ett schema eller exportera en säkerhetskopia först.");
    }}>
      <fieldset><legend>Vilka rum vill du ta?</legend><div className={styles.checkGrid}>
        {rooms.map(({ id, label }) => <label key={id} className={styles.check}><input type="checkbox" name="room" value={id} defaultChecked={defaultCleaning.rooms.includes(id)} />{label}</label>)}
      </div></fieldset>
      <div className={styles.fields}>
        <label>Minuter tillgängliga per tillfälle<input type="number" name="minutes" inputMode="numeric" min={2} max={180} required defaultValue={defaultCleaning.minutes} /></label>
        <label>Energi<select name="energy" defaultValue="medium"><option value="low">Låg</option><option value="medium">Mellan</option><option value="high">Hög</option></select></label>
        <label>Ambitionsnivå<select name="ambition" defaultValue="1">{ambitions.map((label, index) => <option key={label} value={index}>{label}</option>)}</select></label>
        <label>Upplägg<select name="scope"><option value="once">Ett tillfälle</option><option value="weekly">Veckostädning</option></select></label>
      </div>
      <label className={styles.check}><input type="checkbox" name="breaks" defaultChecked />Lägg in korta pauser när tiden räcker</label>
      {error && <p role="alert" className={styles.notice}>{error}</p>}
      <button type="submit" className={`${styles.button} ${styles.primary}`}>Skapa städschema</button>
    </form>
  </PlannerDialog>;
}
