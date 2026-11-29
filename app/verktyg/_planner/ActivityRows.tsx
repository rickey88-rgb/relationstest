"use client";

import { useRef, useState, type PointerEvent } from "react";
import ActivityIcon from "./ActivityIcon";
import { timeLabel, type Activity } from "./model";
import styles from "./planner.module.css";

type Props = {
  items: Activity[];
  currentId?: string;
  onStatus: (activity: Activity) => void;
  onTimer: (activity: Activity) => void;
  onEdit: (activity: Activity) => void;
  onCopy: (activity: Activity) => void;
  onRemove: (activity: Activity) => void;
  onSkip?: (activity: Activity) => void;
  onMove: (id: string, target: string, after: boolean) => void;
};

function closeMenu(button: HTMLButtonElement) {
  const menu = button.closest("details");
  if (!menu) return;
  menu.open = false;
  menu.querySelector("summary")?.focus();
}

export default function ActivityRows({ items, currentId, onStatus, onTimer, onEdit, onCopy, onRemove, onSkip, onMove }: Props) {
  const list = useRef<HTMLOListElement>(null);
  const pointer = useRef<{ id: string; startX: number; startY: number; moved: boolean } | null>(null);
  const [target, setTarget] = useState<{ id: string; after: boolean } | null>(null);

  function begin(event: PointerEvent<HTMLButtonElement>, id: string) {
    if (!event.isPrimary || event.button !== 0) return;
    pointer.current = { id, startX: event.clientX, startY: event.clientY, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function getTarget(event: PointerEvent<HTMLButtonElement>) {
    const row = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>("[data-activity-row]");
    if (!row || !list.current?.contains(row) || !row.dataset.activityRow) return null;
    const bounds = row.getBoundingClientRect();
    return { id: row.dataset.activityRow, after: event.clientY > bounds.top + bounds.height / 2 };
  }

  function drag(event: PointerEvent<HTMLButtonElement>) {
    const state = pointer.current;
    if (!state) return;
    if (!state.moved && Math.hypot(event.clientX - state.startX, event.clientY - state.startY) < 5) return;
    state.moved = true;
    if (event.clientY < 48) window.scrollBy(0, -12);
    if (event.clientY > window.innerHeight - 48) window.scrollBy(0, 12);
    const next = getTarget(event);
    setTarget(next && next.id !== state.id ? next : null);
  }

  function end(event?: PointerEvent<HTMLButtonElement>) {
    const state = pointer.current;
    const drop = event && state?.moved ? getTarget(event) : null;
    pointer.current = null;
    setTarget(null);
    if (state && drop && state.id !== drop.id) onMove(state.id, drop.id, drop.after);
  }

  return <ol className={styles.rows} ref={list}>
    {items.map((item, index) => {
      const when = timeLabel(item);
      return <li key={item.id} className={styles.activityRow} data-activity-row={item.id} data-status={item.status}
        data-current={item.id === currentId || undefined} data-drop={target?.id === item.id ? target.after ? "after" : "before" : undefined}>
        <div className={styles.activityMain}>
          <input className={styles.activityCheck} type="checkbox" aria-label={`Markera ${item.title} som klar`} checked={item.status === "done"} onChange={() => onStatus(item)} />
          <ActivityIcon icon={item.icon} color={item.color} />
          <div className={styles.activityCopy}>
            <h4>{item.title}</h4>
            {(when || item.priority || item.status === "skipped") && <p className={styles.activityMeta}>
              {when && <span>{when}</span>}{item.priority && <strong>Prioriterad</strong>}{item.status === "skipped" && <span>Överhoppad</span>}
            </p>}
            {item.note && <p className={styles.activityNote}>{item.note}</p>}
          </div>
        </div>
        <div className={styles.rowActions}>
          <button type="button" className={styles.button} aria-label={`Starta timer för ${item.title}`} onClick={() => onTimer(item)}>Starta timer</button>
          <button type="button" className={styles.dragHandle} aria-label={`Dra för att flytta ${item.title}`} title="Dra för att flytta" tabIndex={-1} disabled={items.length < 2}
            onPointerDown={(event) => begin(event, item.id)} onPointerMove={drag} onPointerUp={end} onPointerCancel={() => end()} onLostPointerCapture={() => end()}>
            <span aria-hidden="true">⠿</span>
          </button>
          <details className={styles.rowMenu} name="planner-activity-menu">
            <summary aria-label={`Alternativ för ${item.title}`}><span aria-hidden="true">⋯</span></summary>
            <div>
              <button type="button" onClick={(event) => { closeMenu(event.currentTarget); onEdit(item); }}>Redigera</button>
              <button type="button" onClick={(event) => { closeMenu(event.currentTarget); onCopy(item); }}>Duplicera</button>
              {index > 0 && <button type="button" onClick={(event) => { closeMenu(event.currentTarget); onMove(item.id, items[index - 1].id, false); }}>Flytta upp</button>}
              {index < items.length - 1 && <button type="button" onClick={(event) => { closeMenu(event.currentTarget); onMove(item.id, items[index + 1].id, true); }}>Flytta ned</button>}
              {onSkip && <button type="button" onClick={(event) => { closeMenu(event.currentTarget); onSkip(item); }}>{item.status === "skipped" ? "Ta med igen" : "Hoppa över"}</button>}
              <button type="button" onClick={(event) => { closeMenu(event.currentTarget); onRemove(item); }}>Ta bort</button>
            </div>
          </details>
        </div>
      </li>;
    })}
  </ol>;
}
