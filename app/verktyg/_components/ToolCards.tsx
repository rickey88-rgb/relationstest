
import Link from "next/link";
import { publishedTools, toolPath, toolsPath, type Tool } from "../_lib/catalog";
import ToolGraphic from "./ToolGraphic";
import type { PlannerKind } from "../_planner/model";
import styles from "../tools.module.css";

export function ToolCards({ tools }: { tools: readonly Tool[] }) {
  return (
    <ul className={styles.cards} data-plan-cards={tools[0]?.category === "planering-och-struktur" || undefined}>
      {tools.map((tool) => (
        <li key={tool.id} className={styles.card}>
          <div className={styles.cardArt} data-kind={tool.visual} aria-hidden="true">
            {tool.category === "planering-och-struktur" ? <PlannerArt kind={tool.visual} /> : <ToolGraphic kind={tool.visual} progress={tool.visual === "segments" ? .7 : .72} />}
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

function PlannerArt({ kind }: { kind: PlannerKind }) {
  const count = { week: 12, day: 4, clean: 3, routine: 3 }[kind];
  return <div className={styles.planArt} data-visual={kind}>{Array.from({ length: count }, (_, index) => <span key={index} />)}</div>;
}

export function HomeTools() {
  return (
    <section className={`${styles.scope} ${styles.homeTools}`} id="gratis-verktyg" aria-labelledby="home-tools-heading">
      <div className={styles.sectionHeading}>
        <div>
          <h2 id="home-tools-heading">Gratis verktyg för tid och planering</h2>
          <p>Följ tiden med valfritt svenskt röststöd eller gör ett eget schema. Direkt i webbläsaren, utan registrering.</p>
        </div>
        <Link href={toolsPath} className={styles.button}>Se alla verktyg</Link>
      </div>
      <ToolCards tools={publishedTools.filter((tool) => tool.category === "tid-och-fokus")} />
      <div className={styles.homePlans}>
        <h3>Planering och struktur</h3>
        <ul>{publishedTools.filter((tool) => tool.category === "planering-och-struktur").map((tool) => (
          <li key={tool.id}><Link className={styles.button} href={toolPath(tool.id)}>{tool.name}</Link></li>
        ))}</ul>
      </div>
    </section>
  );
}
