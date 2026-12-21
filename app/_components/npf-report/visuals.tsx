import type { ReactNode } from "react";
import styles from "./report.module.css";

export function ReportSection({ id, title, lead, children }: { id: string; title: string; lead?: string; children: ReactNode }) {
  return <section id={id} className={styles.chapter} aria-labelledby={id + "-title"}>
    <header className={styles.chapterHeader}>
      <h2 id={id + "-title"}>{title}</h2>
      {lead && <p>{lead}</p>}
    </header>
    {children}
  </section>;
}
