
import Link from "next/link";
import { publishedTools, toolPath, toolsPath, type Tool } from "../_lib/catalog";
import ToolGraphic from "./ToolGraphic";
import styles from "../tools.module.css";

export function ToolCards({ tools }: { tools: readonly Tool[] }) {
  return (
    <ul className={styles.cards}>
      {tools.map((tool) => (
        <li key={tool.id}>
          <Link href={toolPath(tool.id)} className={styles.card} aria-labelledby={`card-${tool.id}`} aria-describedby={`summary-${tool.id}`}>
            <div className={styles.cardArt} data-kind={tool.visual} aria-hidden="true">
              <ToolGraphic kind={tool.visual} progress={tool.visual === "segments" ? .7 : .72} />
            </div>
            <div className={styles.cardCopy}>
              <h3 id={`card-${tool.id}`}>{tool.name}</h3>
              <p id={`summary-${tool.id}`}>{tool.summary}</p>
              <span aria-hidden="true" className={styles.cardAction}>Öppna verktyget</span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function HomeTools() {
  return (
    <section className={`${styles.scope} ${styles.homeTools}`} id="gratis-verktyg" aria-labelledby="home-tools-heading">
      <div className={styles.sectionHeading}>
        <div>
          <h2 id="home-tools-heading">Gratis verktyg för tid och fokus</h2>
          <p>Tre sätt att göra tiden synlig och ge plats för pauser. Direkt i webbläsaren, utan registrering.</p>
        </div>
        <Link href={toolsPath} className={styles.button}>Se alla verktyg</Link>
      </div>
      <ToolCards tools={publishedTools} />
    </section>
  );
}
