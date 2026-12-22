
import Link from "next/link";
import { AnalyticsSettings } from "../_analytics/AnalyticsProvider";
import Breadcrumbs from "./_components/Breadcrumbs";
import { ToolCards } from "./_components/ToolCards";
import ToolGraphic from "./_components/ToolGraphic";
import ToolShare, { ToolResources, ToolView } from "./_components/ToolShare";
import { publishedCategories, publishedTools, siteUrl, toolPath, toolsDescription, toolsHeading, toolsPath, toolsTitle } from "./_lib/catalog";
import { toolMetadata } from "./_lib/metadata";
import styles from "./tools.module.css";

export const metadata = toolMetadata(`${toolsTitle} | Relationsvarning`, toolsDescription, toolsPath);

export default function ToolsPage() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: publishedTools.map((tool, index) => ({
      "@type": "ListItem", position: index + 1, name: tool.name, url: siteUrl + toolPath(tool.id),
    })),
  };

  return (
    <main className={`${styles.scope} ${styles.page}`}>
      <ToolView id="verktyg" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <div className={styles.container}>
        <Breadcrumbs />
        <header className={styles.hero}>
          <div className={styles.heroCopy}>
            <h1>{toolsHeading}</h1>
            <p>Skapa ett visuellt schema för veckan eller nästa steg. Se tiden som är kvar eller hör den på svenska med någon av våra timers.</p>
            <div className={styles.heroActions}>
              <a className={styles.heroButton} href="#planering-och-struktur">Planering och struktur</a>
              <a className={styles.heroLink} href="#tid-och-fokus">Tid och fokus</a>
            </div>
            <p className={styles.heroMeta}>Alltid gratis · Ingen registrering</p>
          </div>
          <div className={styles.heroArt} aria-hidden="true">
            <div className={styles.heroOrbit} />
            <div className={styles.heroDial} data-kind="dial"><ToolGraphic kind="dial" progress={.74} /></div>
            <div className={styles.heroSegments} data-kind="segments"><ToolGraphic kind="segments" progress={.7} /></div>
          </div>
        </header>

        {publishedCategories.map((category) => <section key={category.id} id={category.id} className={styles.category} aria-labelledby={`${category.id}-heading`}>
          <div className={styles.sectionHeading}>
            <div>
              <h2 id={`${category.id}-heading`}>{category.title}</h2>
              <p>{category.description}</p>
            </div>
          </div>
          <ToolCards tools={category.tools} />
        </section>)}

        <section className={styles.relatedLinks} aria-labelledby="guides-heading">
          <h2 id="guides-heading">Välj stöd utifrån din vardag</h2>
          <p>Börja med en konkret situation. Guiderna hjälper dig att välja om det är ordningen, tiden eller själva starten som behöver bli tydligare.</p>
          <ul className="mt-3">
            <li><Link href="/adhd-i-vardagen">ADHD i vardagen och planering</Link></li>
            <li><Link href="/exekutiva-funktioner">Exekutiva funktioner och igångsättning</Link></li>
            <li><Link href="/autism-och-rutiner">Autism och rutiner</Link></li>
          </ul>
        </section>

        <div className={styles.detailGrid}>
          <ToolShare id="verktyg" title={toolsTitle} description={toolsDescription} path={toolsPath} />
          <ToolResources tools={publishedTools} />
        </div>
        <div className={styles.privacy}><p>Verktygen körs i webbläsaren. Scheman och timerinställningar sparas på enheten.</p><AnalyticsSettings /></div>
      </div>
    </main>
  );
}
