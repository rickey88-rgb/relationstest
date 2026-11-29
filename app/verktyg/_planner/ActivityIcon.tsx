import { colors, iconLines, type Color, type Icon } from "./model";
import type { CSSProperties } from "react";
import styles from "./planner.module.css";

export default function ActivityIcon({ icon, color = "sage" }: { icon: Icon; color?: Color }) {
  const scheme = colors.find(({ id }) => id === color) ?? colors[0];
  return <span className={styles.activityIcon} aria-hidden="true" style={{ "--icon-ink": scheme.ink, "--icon-paper": scheme.paper } as CSSProperties}>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" focusable="false">
      {iconLines[icon].map((line, index) => <polyline key={index} points={line.map(([x, y]) => `${x},${y}`).join(" ")} />)}
    </svg>
  </span>;
}
