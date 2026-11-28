import Link from "next/link";
import Brand from "./Brand";
import HeaderAccountLink from "./HeaderAccountLink";
import SiteHeaderLinks from "./SiteHeaderLinks";
import { BOOK_CATALOG } from "../_lib/bookCatalog";
import styles from "./SiteHeader.module.css";

const bookPaths = BOOK_CATALOG.map((book) => book.path);

export default function SiteHeader() {
  return <header className={styles.header}>
    <div className={styles.inner}>
      <Link href="/" className={styles.homeLink} aria-label="Relationsvarning – startsidan">
        <Brand className={styles.brand} markClassName={styles.brandMark} />
      </Link>
      <div className={styles.actions}>
        <div className={styles.assurance} data-site-test-assurance>
          <span>Anonymt</span><span aria-hidden="true">·</span>
          <span>Ingen registrering</span><span aria-hidden="true">·</span><span>Direkt resultat</span>
        </div>
        <nav aria-label="Huvudnavigation" className={styles.nav}>
          <SiteHeaderLinks bookPaths={bookPaths} />
          <HeaderAccountLink />
        </nav>
      </div>
    </div>
  </header>;
}
