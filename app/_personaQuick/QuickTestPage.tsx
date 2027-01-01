import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { QuickTest } from "../../content/persona-quick-tests";
import Shell from "../persona/_ipip/Shell";
import { offer } from "../persona/_ipip/settings";
import s from "../persona/_ipip/persona.module.css";
import q from "./quick.module.css";
import Questionnaire from "./Questionnaire";

export function quickMetadata({ route, title, description }: QuickTest): Metadata {
  const url = new URL(route, offer.url).href;
  return {
    title, description, alternates: { canonical: url },
    robots: { index: true, follow: true },
    openGraph: { type: "website", locale: "sv_SE", title, description, url },
    twitter: { card: "summary", title, description },
  };
}

export default function QuickTestPage({ test }: { test: QuickTest }) {
  return <Shell test>
    <Questionnaire test={test}>
      <aside className={q.promo} aria-labelledby="more">
        <div>
          <div className={s.kicker}>Persona · Big Five</div>
          <h2 id="more">Hur hänger dina drag ihop?</h2>
          <p>Utforska fler sidor av dig själv med Personas 120 frågor. Du får se fem dimensioner, en sammanfattning och en personlig insikt gratis.</p>
          <p>Den valfria premiumrapporten går igenom 30 fasetter i tio kapitel med exempel från relationer, arbete och återhämtning. Engångspris {offer.sek} kr inklusive PDF.</p>
          <Link className={s.primary} href="/persona">Utforska Persona <span aria-hidden="true">→</span></Link>
        </div>
        <Image src="/persona/profil.svg" alt="" width={640} height={610} unoptimized />
      </aside>
      <section className={q.reading}>
        <h2>Så fungerar snabbtestet</h2>
        <p>{test.context}</p>
        <p>Fyra påståenden per tema belyser två olika sätt att agera. Vi väger ihop hur ofta du känner igen dig i vardera sättet. Vid liten skillnad får du ett förslag som låter dig utforska båda. Du jämförs inte med andra.</p>
        <p>Frågorna är skrivna för den här övningen. Svaren finns bara i sidans minne och försvinner om du laddar om. <Link className={s.textLink} href="/persona-metodik">Läs om metoden bakom det längre testet</Link></p>
        <h2>Läs vidare och prova fler test</h2>
        <ul className={s.knowledgeGrid}>{test.related.map(link =>
          <li key={link.href}><Link href={link.href}>{link.label}<span aria-hidden="true">→</span></Link></li>)}</ul>
      </section>
    </Questionnaire>
  </Shell>;
}
