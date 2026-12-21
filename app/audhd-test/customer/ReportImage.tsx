import Image from "next/image";
import type { Market } from "../../_content/market";
import { audhdExampleImage } from "./config";
import styles from "./customer.module.css";

export default function ReportImage({ market, name, alt = "", eager = false }: { market: Market; name: string; alt?: string; eager?: boolean }) {
  return <Image src={audhdExampleImage(market, name)} alt={alt} fill unoptimized loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "low"} className={styles.reportImage} />;
}
