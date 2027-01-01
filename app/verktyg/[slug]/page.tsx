
import { notFound } from "next/navigation";
import Link from "next/link";
import { AnalyticsSettings } from "../../_analytics/AnalyticsProvider";
import Breadcrumbs from "../_components/Breadcrumbs";
import TimerPanel from "../_components/TimerPanel";
import { ToolCards } from "../_components/ToolCards";
import ToolShare, { ToolResources, ToolView } from "../_components/ToolShare";
import { findTool, publishedTools, siteUrl, toolPath } from "../_lib/catalog";
import { toolMetadata } from "../_lib/metadata";
import PlannerPanel from "../_planner/PlannerPanel";
import { templates } from "../_planner/templates";
import styles from "../tools.module.css";

type RouteProps = { params: Promise<{ slug: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return publishedTools.map((tool) => ({ slug: tool.id }));
}

async function getTool(params: RouteProps["params"]) {
  const tool = findTool((await params).slug);
  if (!tool) notFound();
  return tool;
}

export async function generateMetadata({ params }: RouteProps) {
  const tool = await getTool(params);
  return toolMetadata(tool.title, tool.description, toolPath(tool.id));
}

export default async function ToolPage({ params }: RouteProps) {
  const tool = await getTool(params);
  const path = toolPath(tool.id);
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: tool.name,
    url: siteUrl + path,
    description: tool.description,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Webbläsare",
    inLanguage: "sv",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: 0, priceCurrency: "SEK" },
  };
  const planner = tool.category === "planering-och-struktur";
  const related = publishedTools.filter((candidate) => candidate.id !== tool.id && candidate.category === tool.category);

  return (
    <main className={`${styles.scope} ${styles.page}`}>
      <ToolView id={tool.id} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <div className={styles.container}>
        <Breadcrumbs tool={tool} />
        <header className={styles.toolHeader}>
          <h1>{"heading" in tool ? tool.heading : tool.name}</h1>
          <p>{tool.summary}</p>
        </header>

        {tool.category === "planering-och-struktur"
          ? <PlannerPanel key={tool.id} id={tool.id} kind={tool.visual} />
          : <TimerPanel key={tool.id} id={tool.id} kind={tool.visual} />}

        <div className={styles.detailGrid}>
          <section className={styles.infoPanel} aria-labelledby="examples-heading">
            <h2 id="examples-heading">{"examplesHeading" in tool ? tool.examplesHeading : "Prova i vardagen"}</h2>
            {tool.examples.map((example) => <div className={styles.example} key={example.title}>
              <h3>{example.title}</h3>
              <p>{example.text}</p>
            </div>)}
          </section>
          <section className={styles.infoPanel} aria-labelledby="faq-heading">
            <h2 id="faq-heading">Vanliga frågor</h2>
            <div className={styles.faq}>{tool.faq.map(({ question, answer }) => (
              <details key={question} className={styles.settings}><summary>{question}</summary><p>{answer}</p></details>
            ))}</div>
          </section>
        </div>

        {"playbookPrompt" in tool && <section className={styles.infoPanel} aria-labelledby="planning-support">
          <h2 id="planning-support">Mer stöd för vardagen</h2>
          <div className={styles.example}>
            <p>{tool.playbookPrompt} <Link className="underline underline-offset-4" href="/adhd-playbook">ADHD PLAYBOOK</Link>.</p>
            <p>Om du ofta har svårt att hålla fokus och planera i flera delar av livet kan du använda <Link className="underline underline-offset-4" href="/adhd-test">ADHD-testet för vuxna</Link> för egen reflektion.</p>
          </div>
        </section>}

        <div className={styles.detailGrid}>
          <ToolShare id={tool.id} title={planner ? `${tool.name} med gratis mallar` : `${tool.name} med svenskt röststöd`} description={tool.description} path={path} />
          <ToolResources tools={[tool]} />
        </div>

        {tool.category === "planering-och-struktur" && <section className={styles.infoPanel} aria-labelledby="template-links-heading">
          <h2 id="template-links-heading">Färdiga mallar att använda eller rekommendera</h2>
          <ul className={styles.templateLinks}>{templates[tool.visual].map((template) => <li key={template.id}>
            <a className={styles.button} href={`?mall=${template.id}#schema`}>{template.title}</a>
          </li>)}</ul>
        </section>}

        <section className={styles.relatedLinks} aria-labelledby="combine-tools-heading">
          <h2 id="combine-tools-heading">{planner ? "Kombinera schemat med en fristående timer" : "Planera det du vill ge tid åt"}</h2>
          <ul>{publishedTools.filter((item) => planner ? item.category === "tid-och-fokus" : item.id === "dagsschema" || item.id === "rutinschema").map((item) =>
            <li key={item.id}><Link className={styles.button} href={toolPath(item.id)}>{item.name}</Link></li>)}</ul>
        </section>

        {related.length > 0 && <section className={styles.category} aria-labelledby="related-heading">
          <div className={styles.sectionHeading}><h2 id="related-heading">{planner ? "Fler verktyg för planering och struktur" : "Fler verktyg för tid och fokus"}</h2></div>
          <ToolCards tools={related} />
        </section>}
        <div className={styles.privacy}><p>{planner ? "Verktyget är gratis. Schemat sparas i webbläsaren. Exportera en säkerhetskopia om du vill kunna öppna det på en annan enhet." : "Verktyget är gratis. Dina timerinställningar sparas på enheten."}</p><AnalyticsSettings /></div>
      </div>
    </main>
  );
}
