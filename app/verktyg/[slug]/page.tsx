
import { notFound } from "next/navigation";
import { AnalyticsSettings } from "../../_analytics/AnalyticsProvider";
import Breadcrumbs from "../_components/Breadcrumbs";
import TimerPanel from "../_components/TimerPanel";
import { ToolCards } from "../_components/ToolCards";
import ToolShare, { ToolResources, ToolView } from "../_components/ToolShare";
import { findTool, publishedTools, siteUrl, toolPath } from "../_lib/catalog";
import { toolMetadata } from "../_lib/metadata";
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
  const related = publishedTools.filter((candidate) => candidate.id !== tool.id && candidate.category === tool.category);

  return (
    <main className={`${styles.scope} ${styles.page}`}>
      <ToolView id={tool.id} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <div className={styles.container}>
        <Breadcrumbs tool={tool} />
        <header className={styles.toolHeader}>
          <h1>{tool.name}</h1>
          <p>{tool.summary}</p>
        </header>

        <TimerPanel key={tool.id} id={tool.id} kind={tool.visual} />

        <div className={styles.detailGrid}>
          <section className={styles.infoPanel} aria-labelledby="examples-heading">
            <h2 id="examples-heading">Prova i vardagen</h2>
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

        <div className={styles.detailGrid}>
          <ToolShare id={tool.id} title={`${tool.name} med svenskt röststöd`} description={tool.description} path={path} />
          <ToolResources tools={[tool]} />
        </div>

        {related.length > 0 && <section className={styles.category} aria-labelledby="related-heading">
          <div className={styles.sectionHeading}><h2 id="related-heading">Fler verktyg för tid och fokus</h2></div>
          <ToolCards tools={related} />
        </section>}
        <div className={styles.privacy}><p>Verktyget är gratis. Dina timerinställningar sparas på enheten.</p><AnalyticsSettings /></div>
      </div>
    </main>
  );
}
