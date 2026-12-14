import Link from "next/link";
import { AnalyticsSettings } from "../../_analytics/AnalyticsProvider";
import s from "./persona.module.css";
export default function Shell({children,test=false}:{children:React.ReactNode;test?:boolean}){
  return <div className={s.root}>
    <a className={s.skip} href="#innehall">Till innehållet</a>
    <header className={s.nav}>
      <Link href="/persona" className={s.brand} aria-label="Persona startsida">
        <svg width="37" height="37" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
          {[0,1,2,3,4].map(i=><ellipse key={i} cx={14+i*3} cy="20" rx={8+i*.55} ry="17" transform="rotate(22 20 20)"/>)}
        </svg>Persona</Link>
      {test?<Link href="/persona">Avsluta testet ↗</Link>:<nav aria-label="Persona"><a href="#rapport">Rapporten</a><a href="#metod">Metod</a><a href="#fragor">Vanliga frågor</a><Link href="/mina-sidor">Mina sidor ↗</Link></nav>}
    </header>
    <main id="innehall">{children}</main>
    <footer className={s.footer}><Link href="/">Relationsvarning.se</Link><Link href="/mina-sidor">Mina sidor</Link><Link href="/integritet">Integritet</Link><AnalyticsSettings/><Link href="/kontakt">Kontakt</Link></footer>
  </div>;
}
