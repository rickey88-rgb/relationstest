"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import styles from "./planner.module.css";

export default function PlannerDialog({ title, children, onClose, print = false }: { title: string; children: ReactNode; onClose: () => void; print?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const previous = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus();
    };
  }, []);

  return createPortal(
    <div className={print ? styles.printMount : undefined}>
      <dialog ref={ref} aria-labelledby={titleId} className={`${styles.dialog} ${print ? styles.printDialog : ""}`}
        onCancel={(event) => { event.preventDefault(); onClose(); }}>
        <header className={styles.dialogHeading}>
          <h2 id={titleId}>{title}</h2>
          <button type="button" className={styles.button} onClick={onClose}>Stäng</button>
        </header>
        {children}
      </dialog>
    </div>,
    document.body,
  );
}
