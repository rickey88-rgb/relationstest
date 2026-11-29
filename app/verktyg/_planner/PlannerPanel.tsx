"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ChangeEvent } from "react";
import { trackEvent } from "../../_analytics/analytics";
import { siteUrl, toolPath, type PlannerId } from "../_lib/catalog";
import ActivityIcon from "./ActivityIcon";
import ActivityRows from "./ActivityRows";
import { ActivityTimer, useActivityTimer } from "./ActivityTimer";
import PlannerDialog from "./PlannerDialog";
import { ActivityForm, CleaningForm, DayPicker, ScheduleForm } from "./PlannerForms";
import PrintPreview from "./PrintPreview";
import { publicTemplate, templates } from "./templates";
import {
  activityPair, changeSchedule, days, duplicateActivity, duplicateSchedule, MAX_ACTIVITIES, MAX_BACKUP_BYTES, MAX_SCHEDULES,
  moveActivity, newSchedule, orderedItems, parts, plannerNames, readWorkspace, setStatus, timeLabel, updateItems, usesDays, visibleDays, activeSchedule,
  type Activity, type Day, type Part, type PlannerKind, type Schedule, type Status,
  mergeBackup,
} from "./model";
import { downloadLocal, useWorkspace } from "./useWorkspace";
import styles from "./planner.module.css";

type Overlay =
  | { type: "activity"; original?: Activity; part: Part }
  | { type: "details" | "templates" | "clean" | "print" | "copyDay" }
  | { type: "confirm"; action: "reset" | "clear" | "delete" };

const subscribeLocation = (listen: () => void) => {
  window.addEventListener("popstate", listen);
  return () => window.removeEventListener("popstate", listen);
};
const readTemplateId = () => new URLSearchParams(location.search).get("mall") ?? "";
const noTemplateId = () => "";

export default function PlannerPanel({ id, kind }: { id: PlannerId; kind: PlannerKind }) {
  const store = useWorkspace(kind);
  const schedule = activeSchedule(store.workspace);
  const timer = useActivityTimer(id);
  const [day, setDay] = useState<Day>("mon");
  const [overlay, setOverlay] = useState<Overlay | null>(null);
  const [notice, setNotice] = useState("");
  const [dayFocus, setDayFocus] = useState(false);
  const [minute, setMinute] = useState<number>();
  const inputRef = useRef<HTMLInputElement>(null);
  const editorRef = useRef<HTMLElement>(null);
  const mall = useSyncExternalStore(subscribeLocation, readTemplateId, noTemplateId);
  const [appliedTemplate, setAppliedTemplate] = useState("");
  const recommended = appliedTemplate === mall ? undefined : publicTemplate(kind, mall);
  const kindName = plannerNames[kind];
  const shownDays = visibleDays(schedule);
  const activeDay = shownDays.some(({ id }) => id === day) ? day : "mon";
  const daysInUse = usesDays(schedule);
  const done = schedule.items.filter(({ status }) => status === "done").length;
  const skipped = schedule.items.filter(({ status }) => status === "skipped").length;
  const list = orderedItems(schedule).filter((item) => (!daysInUse || item.day === activeDay) && (!schedule.hideDone || item.status !== "done"));
  const pair = activityPair(schedule, minute);
  const guide = kind === "routine" && (schedule.flow === "running" || schedule.flow === "paused");
  const focused = (kind === "day" && dayFocus) || guide;

  useEffect(() => {
    if (kind !== "day") return;
    function updateMinute() {
      const now = new Date();
      setMinute(now.getHours() * 60 + now.getMinutes());
    }
    const first = window.setTimeout(updateMinute, 0);
    const interval = window.setInterval(updateMinute, 20_000);
    document.addEventListener("visibilitychange", updateMinute);
    return () => { window.clearTimeout(first); window.clearInterval(interval); document.removeEventListener("visibilitychange", updateMinute); };
  }, [kind]);

  function close() { setOverlay(null); }

  function jumpToEditor() {
    window.requestAnimationFrame(() => editorRef.current?.scrollIntoView({ block: "nearest" }));
  }

  function modify(transform: (current: Schedule) => Schedule, undoable = true) {
    store.change((value) => {
      const previous = activeSchedule(value);
      const next = transform(previous);
      return next === previous ? value : changeSchedule(value, next);
    }, undoable);
  }

  function create(next: Schedule, message = "Schemat skapades.", templateId?: string) {
    if (store.workspace.schedules.length >= MAX_SCHEDULES) {
      setNotice("Du kan spara upp till 30 scheman. Ta bort ett schema för att skapa ett nytt.");
      return false;
    }
    timer.close();
    store.change((value) => ({ ...value, activeId: next.id, schedules: [...value.schedules, next] }));
    setDay("mon");
    setDayFocus(false);
    setNotice(message);
    close();
    trackEvent("tool_schedule_create", { tool_id: id });
    if (templateId) {
      trackEvent("tool_template_select", { tool_id: id, template_id: templateId });
      setAppliedTemplate(templateId);
    }
    jumpToEditor();
    return true;
  }

  function changeActive(activeId: string) {
    timer.close();
    store.change((value) => ({ ...value, activeId }), false);
    setDay("mon");
    setDayFocus(false);
    setNotice("");
  }

  function saveActivity(item: Activity, repeat: Day[]) {
    const adding = !schedule.items.some(({ id }) => id === item.id);
    if (schedule.items.length + Number(adding) + repeat.length > MAX_ACTIVITIES) return false;
    modify((current) => {
      const existing = current.items.some(({ id }) => id === item.id);
      if (current.items.length + Number(!existing) + repeat.length > MAX_ACTIVITIES) return current;
      const items = existing ? current.items.map((other) => other.id === item.id ? item : other) : [...current.items, item];
      return updateItems(current, [...items, ...repeat.map((day) => duplicateActivity(item, day))]);
    });
    if (adding && schedule.id === "starter" && !schedule.items.length) trackEvent("tool_schedule_create", { tool_id: id });
    if (daysInUse && shownDays.some(({ id }) => id === item.day)) setDay(item.day);
    setNotice(repeat.length ? "Aktiviteten sparades på de valda dagarna." : "Aktiviteten sparades.");
    close();
    return true;
  }

  function copyItem(item: Activity) {
    if (schedule.items.length >= MAX_ACTIVITIES) { setNotice("Schemat har plats för högst 240 aktiviteter."); return; }
    modify((current) => {
      const index = current.items.findIndex(({ id }) => id === item.id);
      if (index < 0 || current.items.length >= MAX_ACTIVITIES) return current;
      const items = [...current.items];
      items.splice(index + 1, 0, duplicateActivity(items[index]));
      return updateItems(current, items);
    });
    setNotice("Aktiviteten duplicerades.");
  }

  function removeItem(item: Activity) {
    if (timer.item?.id === item.id) timer.close();
    modify((current) => updateItems(current, current.items.filter(({ id }) => id !== item.id)));
    setNotice("Aktiviteten togs bort.");
  }

  function updateStatus(item: Activity, status: Status) {
    if (timer.item?.id === item.id && status !== "todo") timer.close();
    const finished = kind === "routine" && schedule.flow === "running" && status !== "todo" && schedule.items.filter(({ status }) => status === "todo").length === 1 && item.status === "todo";
    modify((current) => setStatus(current, item.id, status));
    setNotice(finished ? "Rutinen är klar." : status === "done" ? "Aktiviteten markerades som klar." : status === "skipped" ? "Aktiviteten hoppades över." : "Aktiviteten är med igen.");
    if (finished) trackEvent("tool_routine_complete", { tool_id: id });
  }

  function startRoutine() {
    if (!schedule.items.length) return;
    const restart = !pair.current;
    modify((current) => ({
      ...current, flow: "running", items: restart ? current.items.map((item) => ({ ...item, status: "todo" })) : current.items,
    }));
    setNotice("Rutinen är igång.");
    trackEvent("tool_routine_start", { tool_id: id });
    jumpToEditor();
  }

  function confirm(action: "reset" | "clear" | "delete") {
    timer.close();
    if (action === "delete") {
      store.change((value) => {
        const rest = value.schedules.filter((item) => item.id !== value.activeId);
        const schedules = rest.length ? rest : [newSchedule(kind)];
        return { ...value, schedules, activeId: schedules[0].id };
      });
      setDay("mon");
    } else {
      modify((current) => ({
        ...current, flow: "ready", items: action === "clear" ? [] : current.items.map((item) => ({ ...item, status: "todo" })),
        goal: action === "clear" ? "" : current.goal, note: action === "clear" ? "" : current.note,
      }));
    }
    setDayFocus(false);
    setNotice(action === "delete" ? "Schemat togs bort." : action === "clear" ? "Schemat tömdes." : "Alla markeringar nollställdes.");
    close();
  }

  async function importFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    try {
      if (file.size > MAX_BACKUP_BYTES) throw new Error("Filen är för stor.");
      const imported = readWorkspace(await file.text(), kind);
      let restored = false;
      store.change((value) => {
        const next = mergeBackup(value, imported, kind);
        restored = next !== value;
        return next;
      });
      if (!restored) {
        setNotice("Säkerhetskopian ryms inte. Biblioteket kan innehålla högst 30 scheman.");
        return;
      }
      timer.close();
      setDay("mon");
      setDayFocus(false);
      setNotice(`${imported.schedules.length} ${imported.schedules.length === 1 ? "schema importerades." : "scheman importerades."}`);
    } catch { setNotice("Filen kunde inte läsas. Välj en JSON-säkerhetskopia från det här verktyget."); }
  }

  function exportBackup() {
    downloadLocal(new Blob([JSON.stringify(store.workspace, null, 2)], { type: "application/json" }), `relationsvarning-${id}.json`);
    setNotice("Säkerhetskopian hämtades.");
  }

  async function copyTemplate(idToCopy: string) {
    const url = `${siteUrl}${toolPath(id)}?mall=${idToCopy}#schema`;
    try { await navigator.clipboard.writeText(url); setNotice("Mallänken kopierades."); }
    catch { setNotice("Markera mallens länk och kopiera den från adressfältet."); }
  }

  function rows(items: Activity[]) {
    return <ActivityRows items={items} currentId={kind === "day" ? pair.current?.id : undefined}
      onStatus={(item) => updateStatus(item, item.status === "done" ? "todo" : "done")}
      onTimer={timer.start} onEdit={(item) => setOverlay({ type: "activity", original: item, part: item.part })}
      onCopy={copyItem} onRemove={removeItem} onSkip={kind === "clean" || kind === "routine" ? (item) => updateStatus(item, item.status === "skipped" ? "todo" : "skipped") : undefined}
      onMove={(id, target, after) => { modify((current) => moveActivity(current, id, target, after)); setNotice("Aktivitetens plats ändrades."); }} />;
  }

  return <section id="schema" aria-label={`${kindName} – redigerare`} className={styles.app} data-kind={kind} data-look={schedule.appearance}>
    <div className={styles.appTop}>
      <div className={styles.appTitle}>
        <span className={styles.appMark}><ActivityIcon icon={kind === "clean" ? "spark" : kind === "routine" ? "sun" : "list"} color={kind === "clean" ? "sand" : kind === "routine" ? "violet" : "sage"} /></span>
        <div><h2>{schedule.title}</h2><button className={styles.textButton} type="button" onClick={() => setOverlay({ type: "details" })}>Ändra namn och anteckningar</button></div>
      </div>
      <div className={styles.topActions}>
        <button type="button" className={styles.button} onClick={() => { timer.pause(); setOverlay({ type: "print" }); }}>Skriv ut eller spara PDF</button>
        <button type="button" className={styles.button} disabled={!store.canUndo} onClick={() => { timer.close(); store.undo(); setNotice("Senaste ändringen ångrades."); }}>Ångra</button>
      </div>
    </div>

    <ActivityTimer timer={timer} />
    <div className={styles.notices}>
      {store.problem && <p role="status" className={styles.notice}>{store.problem === "read"
        ? "Sparade scheman kunde inte läsas. Du kan importera en säkerhetskopia eller börja om."
        : "Webbläsaren kunde inte spara ändringen. Exportera en säkerhetskopia om du vill behålla den."}</p>}
      <p role="status" className={notice ? styles.notice : styles.sr}>{notice}</p>
    </div>

    {recommended && <div className={styles.templateSuggestion}>
      <div><strong>Föreslagen mall</strong><p>{recommended.title}</p></div>
      <button type="button" className={`${styles.button} ${styles.primary}`} onClick={() => create(recommended.make(), "Schemat skapades från mallen.", recommended.id)}>Använd mallen</button>
    </div>}

    <div className={styles.workspace} data-focused={focused}>
      {!focused && <aside className={styles.sidebar} aria-label="Schemaalternativ">
        <div className={styles.sidebarSection}>
          <label className={styles.field}>Sparade scheman
            <select value={schedule.id} onChange={(event) => changeActive(event.target.value)}>
              {store.workspace.schedules.map((entry) => <option value={entry.id} key={entry.id}>{entry.title}</option>)}
            </select>
          </label>
          <button className={styles.button} type="button" onClick={() => setOverlay({ type: "templates" })}>Välj en mall</button>
          {kind === "clean" && <button className={`${styles.button} ${styles.primary}`} type="button" onClick={() => setOverlay({ type: "clean" })}>Planera städningen</button>}
          <button className={styles.button} type="button" onClick={() => create(newSchedule(kind), "Ett tomt schema skapades.")}>Nytt tomt schema</button>
        </div>
        <details className={styles.disclosure}>
          <summary>Hantera schemat</summary>
          <div className={styles.moreActions}>
            <button type="button" className={styles.button} onClick={() => create(duplicateSchedule(schedule), kind === "week" ? "Veckan duplicerades." : "Schemat duplicerades.")}>{kind === "week" ? "Duplicera veckan" : "Duplicera schemat"}</button>
            <button type="button" className={styles.button} onClick={() => setOverlay({ type: "confirm", action: "reset" })}>Nollställ markeringar</button>
            <button type="button" className={styles.button} onClick={() => setOverlay({ type: "confirm", action: "clear" })}>Töm schemat</button>
            <button type="button" className={styles.button} onClick={() => setOverlay({ type: "confirm", action: "delete" })}>Ta bort schemat</button>
          </div>
        </details>
        <details className={styles.disclosure}>
          <summary>Säkerhetskopia</summary>
          <div className={styles.moreActions}>
            <button type="button" className={styles.button} onClick={exportBackup}>Exportera JSON</button>
            <button type="button" className={styles.button} onClick={() => inputRef.current?.click()}>Importera JSON</button>
            <input ref={inputRef} hidden type="file" accept=".json,application/json" onChange={(event) => void importFile(event)} />
            <p>Scheman sparas i den här webbläsaren. De kan försvinna om webbläsardata raderas.</p>
          </div>
        </details>
      </aside>}

      <section className={styles.editor} aria-label="Redigera och följ schemat" ref={editorRef}>
        {focused ? <div className={styles.focusPane}>
          <div className={styles.editorHead}>
            <h3>{guide ? schedule.flow === "paused" ? "Rutinen är pausad" : "Rutinen steg för steg" : "Fokusvy"}</h3>
            {guide ? <button className={styles.button} type="button" onClick={() => { timer.close(); modify((current) => ({ ...current, flow: "ready" })); }}>Visa hela rutinen</button>
              : <button className={styles.button} type="button" onClick={() => setDayFocus(false)}>Visa hela dagen</button>}
          </div>
          <CurrentNext current={pair.current} next={pair.next} onTimer={guide && schedule.flow === "paused" ? undefined : timer.start}
            onDone={guide && schedule.flow === "paused" ? undefined : (item) => updateStatus(item, "done")}
            onSkip={guide && schedule.flow === "running" ? (item) => updateStatus(item, "skipped") : undefined} />
          {guide && <button type="button" className={styles.button} onClick={() => {
            const paused = schedule.flow === "paused";
            if (!paused) timer.pause();
            modify((current) => ({ ...current, flow: paused ? "running" : "paused" }));
          }}>{schedule.flow === "paused" ? "Fortsätt rutinen" : "Pausa rutinen"}</button>}
        </div> : <>
          <div className={styles.editorHead}>
            <div><h3>{kind === "routine" ? "Rutinens steg" : kind === "clean" ? "Städlistan" : kind === "week" ? "Veckans aktiviteter" : "Dagens aktiviteter"}</h3>
              {schedule.items.length > 0 && <p>{done} av {schedule.items.length} klara{skipped > 0 ? ` · ${skipped} överhoppade` : ""}</p>}</div>
            <button type="button" className={`${styles.button} ${styles.primary}`} onClick={() => setOverlay({ type: "activity", part: "morning" })}>Lägg till aktivitet</button>
          </div>

          {(schedule.goal || schedule.note) && <div className={styles.notes}>
            {schedule.goal && <div><h4>Veckomål</h4><p>{schedule.goal}</p></div>}
            {schedule.note && <div><h4>Anteckningar</h4><p>{schedule.note}</p></div>}
          </div>}

          {kind === "week" && <div className={styles.options}>
            <label className={styles.inlineSelect}>Vecka<select value={schedule.weekdaysOnly ? "weekdays" : "all"} onChange={(event) => modify((current) => ({ ...current, weekdaysOnly: event.target.value === "weekdays" }))}>
              <option value="all">Hela veckan</option><option value="weekdays">Vardagar</option>
            </select></label>
            <label className={styles.inlineSelect}>Indelning<select value={schedule.weekView} onChange={(event) => {
              const weekView = event.target.value as Schedule["weekView"];
              modify((current) => ({ ...current, weekView, order: weekView === "clock" ? "time" : "manual" }));
            }}><option value="parts">Delar av dagen</option><option value="clock">Klockslag</option></select></label>
            {schedule.weekView === "clock" && <label className={styles.check}><input type="checkbox" checked={schedule.order === "time"} onChange={(event) => modify((current) => ({ ...current, order: event.target.checked ? "time" : "manual" }))} />Ordna efter klockslag</label>}
          </div>}

          {daysInUse && <>
            <div className={styles.days} role="group" aria-label="Välj veckodag">
              {shownDays.map((candidate) => <button type="button" key={candidate.id} className={styles.day}
                aria-pressed={activeDay === candidate.id} aria-label={candidate.name} onClick={() => setDay(candidate.id)}>
                <span>{candidate.short}</span><small aria-hidden="true">{schedule.items.filter(({ day }) => day === candidate.id).length}</small>
              </button>)}
            </div>
            <details className={styles.disclosure}>
              <summary>Se veckans dagar tillsammans</summary>
              <div className={styles.weekOverview}>
                {shownDays.map((candidate) => <div key={candidate.id}>
                  <button type="button" className={styles.textButton} onClick={() => setDay(candidate.id)}>{candidate.name}</button>
                  <ul>{orderedItems(schedule).filter(({ day }) => day === candidate.id).slice(0, 3).map((item) => <li key={item.id}>{item.title}</li>)}</ul>
                  {schedule.items.filter(({ day }) => day === candidate.id).length > 3 && <small>Fler aktiviteter finns i dagsvyn.</small>}
                </div>)}
              </div>
            </details>
          </>}

          {kind === "day" && schedule.items.length > 0 && <>
            <CurrentNext current={pair.current} next={pair.next} />
            <div className={styles.options}>
              <button className={styles.button} type="button" onClick={() => setDayFocus(true)}>Öppna fokusvy</button>
              <label className={styles.check}><input type="checkbox" checked={schedule.hideDone} onChange={(event) => modify((current) => ({ ...current, hideDone: event.target.checked }))} />Dölj genomförda</label>
              <label className={styles.check}><input type="checkbox" checked={schedule.order === "time"} onChange={(event) => modify((current) => ({ ...current, order: event.target.checked ? "time" : "manual" }))} />Ordna efter klockslag</label>
            </div>
          </>}
          {kind === "routine" && schedule.items.length > 0 && <button type="button" className={styles.button} onClick={startRoutine}>
            {schedule.flow === "finished" || !pair.current ? "Starta om rutinen" : "Starta rutinen steg för steg"}
          </button>}
          {kind === "clean" && schedule.items.length > 0 && <div className={styles.cleanProgress}>
            <progress value={done} max={schedule.items.length} aria-label="Genomförda städuppgifter" />
            <span>{done} klara{skipped > 0 ? ` · ${skipped} överhoppade` : ""}</span>
          </div>}

          {daysInUse && <div className={styles.dayHeading}>
            <h4>{days.find(({ id }) => id === activeDay)?.name}</h4>
            {kind === "week" && list.length > 0 && <button type="button" className={styles.button} onClick={() => setOverlay({ type: "copyDay" })}>Kopiera dagen</button>}
          </div>}

          {!list.length ? <div className={styles.empty}>
            <ActivityIcon icon={kind === "clean" ? "spark" : "list"} color="sage" />
            <h4>{schedule.items.length && kind === "day" ? "Listan är tom i den här vyn" : "Här finns plats för nästa steg"}</h4>
            <p>{schedule.items.length
              ? "Lägg till en aktivitet eller ändra vad som visas."
              : kind === "clean" ? "Välj rum och tid för att skapa en checklista, eller lägg in din första uppgift."
              : "Välj en mall eller lägg till en aktivitet. Du kan ändra ordningen när du vill."}</p>
            {!schedule.items.length && <button className={styles.button} type="button" onClick={() => setOverlay({ type: kind === "clean" ? "clean" : "templates" })}>
              {kind === "clean" ? "Planera städningen" : "Se färdiga mallar"}
            </button>}
          </div> : kind === "week" && schedule.weekView === "parts" ? <div className={styles.groups}>
            {parts.map((part) => {
              const items = list.filter((item) => item.part === part.id);
              return <div key={part.id} className={styles.group}>
                <div className={styles.groupHead}><h4>{part.label}</h4><button className={styles.textButton} type="button" aria-label={`Lägg till aktivitet under ${part.label.toLowerCase()}`}
                  onClick={() => setOverlay({ type: "activity", part: part.id })}>Lägg till aktivitet</button></div>
                {items.length > 0 && rows(items)}
              </div>;
            })}
          </div> : rows(list)}
        </>}
      </section>
    </div>

    {overlay?.type === "activity" && <ActivityForm schedule={schedule} original={overlay.original} day={activeDay} part={overlay.part} onClose={close} onSave={saveActivity} />}
    {overlay?.type === "details" && <ScheduleForm schedule={schedule} onClose={close} onSave={(values) => {
      modify((current) => ({ ...current, ...values })); setNotice("Ändringarna sparades."); close();
    }} />}
    {overlay?.type === "clean" && <CleaningForm onClose={close} onCreate={(next) => create(next, "Städschemat är klart att redigera.")} />}
    {overlay?.type === "templates" && <PlannerDialog title="Färdiga mallar" onClose={close}>
      <div className={styles.templateList}>{templates[kind].map((template) => <article key={template.id}>
        <div><h3>{template.title}</h3><p>{template.summary}</p></div>
        <div className={styles.modalActions}>
          <button type="button" className={`${styles.button} ${styles.primary}`} onClick={() => create(template.make(), "Schemat skapades från mallen.", template.id)}>Använd mall<span className={styles.sr}> {template.title}</span></button>
          <button type="button" className={styles.button} onClick={() => void copyTemplate(template.id)}>Kopiera mallänk<span className={styles.sr}> {template.title}</span></button>
        </div>
      </article>)}</div>
      <p className={styles.notice} role="status">{notice}</p>
    </PlannerDialog>}
    {overlay?.type === "print" && <PrintPreview schedule={schedule} toolId={id} onClose={close} />}
    {overlay?.type === "copyDay" && <PlannerDialog title="Kopiera dagen" onClose={close}>
      <form className={styles.form} onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const destinations = data.getAll("repeatDay") as Day[];
        if (!destinations.length) { setNotice("Välj minst en dag att kopiera till."); return; }
        const source = orderedItems(schedule).filter(({ day }) => day === activeDay);
        if (schedule.items.length + source.length * destinations.length > MAX_ACTIVITIES) {
          setNotice("Kopiorna ryms inte. Schemat har plats för högst 240 aktiviteter."); return;
        }
        modify((current) => updateItems(current, [...current.items, ...destinations.flatMap((day) => source.map((item) => duplicateActivity(item, day)))]));
        setNotice("Dagens aktiviteter lades till på de valda dagarna.");
        close();
      }}>
        <fieldset><legend>Lägg till dagens aktiviteter på</legend><DayPicker exclude={activeDay} /></fieldset>
        <p role="status" className={styles.notice}>{notice}</p>
        <button type="submit" className={`${styles.button} ${styles.primary}`}>Kopiera aktiviteter</button>
      </form>
    </PlannerDialog>}
    {overlay?.type === "confirm" && <PlannerDialog title={overlay.action === "reset" ? "Nollställ markeringar?" : overlay.action === "clear" ? "Töm schemat?" : "Ta bort schemat?"} onClose={close}>
      <div className={styles.form}>
        <p>{overlay.action === "reset" ? "Klara och överhoppade aktiviteter blir öppna igen." : overlay.action === "clear" ? "Aktiviteter, mål och anteckningar tas bort från schemat." : "Schemat tas bort från den här webbläsarens bibliotek."}</p>
        <div className={styles.modalActions}><button type="button" className={styles.button} onClick={close}>Avbryt</button>
          <button type="button" className={`${styles.button} ${styles.primary}`} onClick={() => confirm(overlay.action)}>Bekräfta</button></div>
      </div>
    </PlannerDialog>}
  </section>;
}

function CurrentNext({ current, next, onTimer, onDone, onSkip }: {
  current?: Activity; next?: Activity; onTimer?: (item: Activity) => void; onDone?: (item: Activity) => void; onSkip?: (item: Activity) => void;
}) {
  return <div className={styles.currentNext}>
    <article>
      <p>Aktuell aktivitet</p>
      {current ? <><div className={styles.pairItem}><ActivityIcon icon={current.icon} color={current.color} />
        <div><h4>{current.title}</h4>{timeLabel(current) && <small>{timeLabel(current)}</small>}</div></div>
        {(onDone || onSkip || onTimer) && <div className={styles.modalActions}>
          {onTimer && <button type="button" className={styles.button} onClick={() => onTimer(current)}>Starta timer</button>}
          {onDone && <button type="button" className={`${styles.button} ${styles.primary}`} onClick={() => onDone(current)}>Markera klar</button>}
          {onSkip && <button type="button" className={styles.button} onClick={() => onSkip(current)}>Hoppa över</button>}
        </div>}</> : <h4>Inga öppna aktiviteter</h4>}
    </article>
    <article>
      <p>Nästa aktivitet</p>
      {next ? <div className={styles.pairItem}><ActivityIcon icon={next.icon} color={next.color} /><div><h4>{next.title}</h4>{timeLabel(next) && <small>{timeLabel(next)}</small>}</div></div>
        : <h4>Inget nästa steg</h4>}
    </article>
  </div>;
}
