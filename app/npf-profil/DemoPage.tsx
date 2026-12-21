import Link from "next/link";
import { notFound } from "next/navigation";
import styles from "../audhd-test/customer/customer.module.css";
import { previewUrl, products, type Product } from "./config";
import Demo from "./Demo";
import NpfReport from "./NpfReport";
import { npfExamples } from "./presentation";

export default function DemoPage({ product, profile }: { product: Product; profile?: string | string[] }) {
  const samples = npfExamples(product);
  const selected = samples.find(item => item.slug === profile);
  if (profile !== undefined && !selected) notFound();
  return <main className={`${styles.demo} px-4 sm:px-6`}>{selected ? <>
    <nav className={styles.actions} aria-label="Exempelrapport">
      <Link href={previewUrl(product)} className={styles.secondary}>← Till metodvisningen</Link>
      <Link href={products[product].path + "/test"} className={styles.primary}>Starta gratis test ↗</Link>
    </nav>
    <NpfReport report={selected.report} />
  </> : <Demo product={product} samples={samples} />}</main>;
}
