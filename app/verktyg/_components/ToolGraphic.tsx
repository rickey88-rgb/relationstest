
import type { CSSProperties } from "react";
import type { TimerKind } from "../_lib/catalog";
import styles from "../tools.module.css";

export const SEGMENTS = 10;

export default function ToolGraphic({ kind, progress }: { kind: TimerKind; progress: number }) {
  const graphicStyle = { "--progress": `${progress * 100}%` } as CSSProperties;

  if (kind === "segments") {
    const remaining = Math.ceil(progress * SEGMENTS);
    return (
      <div className={styles.segmentTrack} aria-hidden="true">
        {Array.from({ length: SEGMENTS }, (_, index) => (
          <span key={index} data-active={index < remaining} />
        ))}
      </div>
    );
  }

  return (
    <div className={styles.dialScale} data-kind={kind} aria-hidden="true">
      <div className={styles.dialFace} style={graphicStyle}>
        <div className={styles.dialCenter} />
      </div>
    </div>
  );
}
