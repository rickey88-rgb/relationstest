import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import styles from "../audhd-test/customer/customer.module.css";
import { npfLocalReview, products, type Product } from "./config";

export default async function LocalCheckout({ product }: { product: Product }) {
  if (!npfLocalReview) notFound();
  if (!/^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/.test((await headers()).get("host") ?? "")) notFound();
  return <main className={`${styles.demo} px-4 sm:px-6`}><section className={styles.demoHeader}>
    <nav><Link href={products[product].path + "/test?checkout=cancelled"}>← Tillbaka till resultatet</Link></nav>
    <p className={styles.eyebrow}>Lokal testkassa</p>
    <h1>Simulerad engångsbetalning</h1><p>{products[product].brand} · 79 SEK. Ingen debitering görs.</p>
    <form className={styles.actions} action={`/api/npf-local-checkout/${product}?confirm=1`} method="post">
      <button type="submit" className={styles.primary}>Bekräfta testbetalning ↗</button>
    </form>
  </section></main>;
}
