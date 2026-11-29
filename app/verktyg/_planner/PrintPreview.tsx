"use client";

import { useState } from "react";
import { trackEvent } from "../../_analytics/analytics";
import type { PlannerId } from "../_lib/catalog";
import ActivityIcon from "./ActivityIcon";
import PlannerDialog from "./PlannerDialog";
import { plannerNames, type Schedule } from "./model";
import { printSections, type PrintOptions } from "./printModel";
import styles from "./planner.module.css";

export default function PrintPreview({ schedule, toolId, onClose }: { schedule: Schedule; toolId: PlannerId; onClose: () => void }) {
  const [options, setOptions] = useState<PrintOptions>({ orientation: schedule.kind === "week" ? "landscape" : "portrait", colors: true, source: true });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function download() {
    if (busy) return;
    setBusy(true);
    setMessage("");
    try {
      const { exportPdf } = await import("./exportPdf");
      await exportPdf(schedule, options);
      trackEvent("tool_pdf_export", { tool_id: toolId });
      setMessage("PDF-filen hämtades.");
    } catch {
      setMessage("PDF-filen kunde inte skapas. Försök igen eller välj Skriv ut och spara som PDF där.");
    } finally { setBusy(false); }
  }

  return <PlannerDialog title="Utskriftsförhandsvisning" onClose={onClose} print>
    <style media="print">{`@page { size: A4 ${options.orientation}; margin: 14mm; }`}</style>
    <div className={styles.printToolbar}>
      <label className={styles.inlineSelect}>A4-layout<select value={options.orientation} onChange={(event) => setOptions((value) => ({ ...value, orientation: event.target.value as PrintOptions["orientation"] }))}>
        <option value="portrait">Stående</option><option value="landscape">Liggande</option>
      </select></label>
      <label className={styles.inlineSelect}>Färgläge<select value={options.colors ? "color" : "mono"} onChange={(event) => setOptions((value) => ({ ...value, colors: event.target.value === "color" }))}>
        <option value="color">Färg</option><option value="mono">Svartvitt</option>
      </select></label>
      <label className={styles.check}><input type="checkbox" checked={options.source} onChange={(event) => setOptions((value) => ({ ...value, source: event.target.checked }))} />Visa källhänvisning</label>
      <div className={styles.modalActions}>
        <button className={`${styles.button} ${styles.primary}`} type="button" disabled={busy} onClick={() => void download()}>{busy ? "Skapar PDF …" : "Hämta PDF"}</button>
        <button className={styles.button} type="button" onClick={() => { trackEvent("tool_print", { tool_id: toolId }); window.print(); }}>Skriv ut</button>
      </div>
      <p role="status" className={message ? styles.notice : styles.sr}>{message}</p>
    </div>

    <article className={styles.printSheet} data-print-mode={options.colors ? "color" : "mono"} data-orientation={options.orientation} data-schedule-print>
      <header><p>{plannerNames[schedule.kind]}</p><h2>{schedule.title}</h2></header>
      {schedule.goal && <div className={styles.printNotes}><h3>Veckomål</h3><p>{schedule.goal}</p></div>}
      {schedule.note && <div className={styles.printNotes}><h3>Anteckningar</h3><p>{schedule.note}</p></div>}
      <div className={styles.printSections}>
        {printSections(schedule).map((section) => <section className={styles.printSection} key={section.title}>
          <h3>{section.title}</h3>
          {section.rows.length ? <ul>{section.rows.map(({ item, caption }) => <li key={item.id}>
            <span className={styles.printCheck} data-status={item.status} aria-label={item.status === "done" ? "Klar" : item.status === "skipped" ? "Överhoppad" : "Öppen"} />
            <ActivityIcon icon={item.icon} color={item.color} />
            <div><strong>{item.title}</strong>{caption && <p>{caption}</p>}{item.note && <p>{item.note}</p>}</div>
          </li>)}</ul> : <p className={styles.printEmpty}>Inga aktiviteter</p>}
        </section>)}
      </div>
      {options.source && <footer>Relationsvarning.se</footer>}
    </article>
  </PlannerDialog>;
}
