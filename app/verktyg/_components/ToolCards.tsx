
import Link from "next/link";
import { publishedTools, toolPath, toolsPath, type Tool } from "../_lib/catalog";
import ToolGraphic from "./ToolGraphic";
import styles from "../tools.module.css";

export function ToolCards({ tools }: { tools: readonly Tool[] }) {
  return (
    <ul className={styles.cards}>
      {tools.map((tool) => (
        <li key={tool.id} className={styles.card}>
          <div className={styles.cardArt} data-kind={tool.visual} aria-hidden="true">
            <ToolGraphic kind={tool.visual} progress={tool.visual === "segments" ? .7 : .72} />
          </div>
          <div className={styles.cardCopy}>
            <h3><Link href={toolPath(tool.id)} className={styles.cardLink} aria-describedby={`summary-${tool.id}`}>{tool.name}</Link></h3>
            <p id={`summary-${tool.id}`}>{tool.summary}</p>
            <span aria-hidden="true" className={styles.cardAction}>Öppna verktyget</span>
          </div>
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
          <p>Tre sätt att följa tiden och ge plats för pauser, med valfritt svenskt röststöd. Direkt i webbläsaren, utan registrering.</p>
        </div>
        <Link href={toolsPath} className={styles.button}>Se alla verktyg</Link>
      </div>
      <ToolCards tools={publishedTools} />
    </section>
  );
}
