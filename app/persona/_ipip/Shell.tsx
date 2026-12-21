import Fingerprint from "./Fingerprint";
import Link from "next/link";
import { AnalyticsSettings } from "../../_analytics/AnalyticsProvider";
import s from "./persona.module.css";
export default function Shell({children,test=false}:{children:React.ReactNode;test?:boolean}){
  return <div className={s.root}>
    <a className={s.skip} href="#innehall">Till innehållet</a>
    <header className={s.nav}>
      <Link href="/persona" className={s.brand} aria-label="Persona startsida">
        <Fingerprint/>Persona</Link>
      {test?<Link href="/persona">Avsluta testet ↗</Link>:<nav aria-label="Persona"><a href="#rapport">Rapporten</a><a href="#metod">Metod</a><a href="#fragor">Vanliga frågor</a><Link href="/mina-sidor">Mina sidor ↗</Link></nav>}
    </header>
    <main id="innehall">{children}</main>
    <footer className={s.footer}><Link href="/">Relationsvarning.se</Link><Link href="/mina-sidor">Mina sidor</Link><Link href="/integritet">Integritet</Link><AnalyticsSettings/><Link href="/kontakt">Kontakt</Link></footer>
  </div>;
}
