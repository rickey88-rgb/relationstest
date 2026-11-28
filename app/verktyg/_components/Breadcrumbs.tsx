
import Link from "next/link";
import { siteUrl, toolsPath, toolPath, type Tool } from "../_lib/catalog";
import styles from "../tools.module.css";

export default function Breadcrumbs({ tool }: { tool?: Tool }) {
  const items = [
    { name: "Start", path: "/" },
    { name: "Gratis verktyg", path: toolsPath },
    ...(tool ? [{ name: tool.name, path: toolPath(tool.id) }] : []),
  ];

  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem", position: index + 1, name: item.name, item: siteUrl + item.path,
    })),
  };

  return (
    <nav aria-label="Brödsmulor" className={styles.breadcrumbs}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <ol>
        {items.map((item, index) => (
          <li key={item.path}>
            {index > 0 && <span aria-hidden="true" className={styles.crumbDivider}>/</span>}
            {index < items.length - 1 ? <Link href={item.path}>{item.name}</Link> : <span aria-current="page">{item.name}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
