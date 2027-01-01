import Image from "next/image";
import Link from "next/link";
import { offer,title,description } from "./settings";
import Shell from "./Shell";
import { Start } from "./Start";
import Sample,{ Contents } from "./Sample";
import s from "./persona.module.css";
import { dimensionLinks, knowledgeLinks } from "../../../content/persona-big-five-factors";
import { explore } from "../../../content/persona-explore";

const faq=[
  ["Vad får jag utan att betala?","Efter alla 120 svar ser du dina fem dimensioner, en kort sammanfattning och en personlig insikt. Du behöver inget konto eller betalkort."],
  ["Vad ingår i Persona Premium?","Du får tio kapitel med en personlighetsradar, en karta över dina 30 delområden och konkreta råd för relationer, arbete och återhämtning. Den fördjupade helhetsanalysen knyter ihop dina svar. Du kan läsa rapporten på webben, ladda ned hela rapporten som PDF och spara en separat sammanfattning på en sida."],
  ["Vad kostar rapporten?","Du betalar "+offer.sek+" kr en gång. Du ser ditt grundresultat innan du bestämmer dig. Inget abonnemang."],
  ["Hur lång tid tar personlighetstestet?", "Räkna preliminärt med "+offer.minutes+" minuter. Tiden är en uppskattning och du kan ta pauser."],
  ["Kan jag hoppa över en fråga?","Ja. Du får tillbaka överhoppade frågor på slutet. Vi räknar bara en fullständig profil när alla 120 har svar. Du kan alltid avstå från att svara."],
  ["Hur sparas mina svar?","Du väljer om utkastet får sparas i den här webbläsaren. Andra som använder samma webbläsare kan i så fall se det. Du kan radera utkastet i testet. Vid köp behöver vi ditt samtycke för att lagra svaren krypterat och leverera rapporten."],
  ["Hur får jag premiumrapporten?","När betalningen är bekräftad öppnar du rapporten på Mina sidor. Där kan du ladda ned både rapporten och sammanfattningen. Du får också ett mejl med instruktioner. Gäståtkomst gäller i högst sju dagar från påbörjat köp. Du kan välja att spara rapporten på ditt konto."],
  ["Hur ska jag tolka resultatet?","Siffrorna visar hur du har beskrivit dig själv. Små skillnader är osäkra. Det finns ingen gemensam poäng för din personlighet och inga svenska befolkningsnormer används. Testet ger ingen diagnos."],
] as const;

export default function PersonaLanding(){
  return <Shell>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({
      "@context":"https://schema.org","@type":"WebPage","@id":offer.url,name:title,description,url:offer.url,inLanguage:"sv-SE",
      about:{"@type":"Thing",name:"Femfaktormodellen"},isPartOf:{"@type":"WebSite",name:"Relationsvarning",url:"https://www.relationsvarning.se/"}
    })}}/>
    <section className={s.hero}>
      <div>
        <p className={s.kicker}>Personlighetstest &nbsp; / &nbsp; Big Five</p>
        <h1 className={s.landingHeading}>Personlighetstest<br/><em>med Big Five.</em></h1>
        <p className={s.lead}>Hur tar du kontakt, fattar beslut och reagerar under press? Svara på 120 påståenden på svenska. Du får se dina fem personlighetsdrag, en kort sammanfattning och en personlig insikt gratis.</p>
        <Start more/>
        <p className={s.fine}>Kostnadsfritt grundresultat. <span>Valfri premiumrapport med 30 fasetter för <b>{offer.sek} kr</b> (engångsköp).</span></p>
      </div>
      <Image priority unoptimized src="/persona/profil.svg" width={640} height={610} alt="" className={s.art}/>
    </section>
    <dl className={s.facts}>{[["120","påståenden"],["5","dimensioner"],["30","fasetter"],[offer.minutes+" min","preliminär tid"]].map(([value,label])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    <section id="rapport" className={s.section}>
      <p className={s.kicker}>Ur Persona Premium</p>
      <h2>Först att ta ordet. <em>Sist att bestämma dig?</em></h2>
      <p className={s.lead}>Du lägger fram en idé för att få igång ett samtal. De andra hör ett färdigt beslut. Se hur två personlighetsdrag kan förklara missförståndet.</p>
      <Sample/>
    </section>
    <section className={s.band}><div className={s.split}>
      <div><p className={s.kicker}>Persona Premium</p><h2>Tio kapitel om <em>dig.</em></h2>
        <p>Din personlighetsradar samlar alla fem dimensioner i en bild. Utforska sedan kartan över dina 30 delområden och se vilka drag som präglar just dig.</p>
        <p>När är en styrka som mest värdefull? När kan den stå i vägen? Den <b>fördjupade helhetsanalysen</b> knyter ihop dina drivkrafter, styrkor och blinda fläckar. Pröva råden i vardagen med en plan för två veckor.</p>
        <p>Läs på mobilen eller ladda ned hela rapporten som PDF. Spara sedan <b>Din profil i korthet</b> som en separat PDF med dina viktigaste insikter på en sida.</p>
        <p className={s.price}><strong>{offer.sek} kr</strong> <span>Engångsbetalning<br/>Inget abonnemang</span></p><Start/></div>
      <Contents/>
    </div></section>
    <section className={s.split} id="metod">
      <div><p className={s.kicker}>Metoden</p><h2>Femfaktormodellen på svenska</h2></div>
      <div><p>Persona utgår från John A. Johnsons IPIP-NEO-120. Du tar ställning till korta påståenden om hur du brukar tänka, känna och agera. Varje svar bidrar till en av 30 fasetter.</p>
        <p>Sex fasetter bildar en dimension. Tillsammans beskriver de extraversion, öppenhet, samvetsgrannhet, tillmötesgående och emotionell reaktivitet.</p>
        <p>Den svenska arbetsöversättningen är ännu inte psykometriskt validerad och resultatet jämförs inte med svenska befolkningsnormer. Tolkningarna ger underlag för egen reflektion.</p>
        <a className={s.textLink} href="https://doi.org/10.1016/j.jrp.2014.05.003" rel="noreferrer">Läs Johnsons originalstudie ↗</a>
        <p><Link className={s.textLink} href="/persona-metodik">Så fungerar Personas metodik och poängsättning →</Link></p></div>
    </section>
    <section className={`${s.section} ${s.knowledge}`} aria-labelledby="knowledge-heading">
      <p className={s.kicker}>Kunskap om personlighet</p>
      <h2 id="knowledge-heading">Lär känna <em>Big Five.</em></h2>
      <p className={s.lead}>Utforska femfaktormodellen, de fem dragen och de 30 delområdena. Guiderna hjälper dig att sätta din egen profil i ett vardagligt sammanhang.</p>
      <Link href={knowledgeLinks.bigFive.href} className={s.textLink}>{knowledgeLinks.bigFive.label} →</Link>
      <ul className={s.knowledgeGrid}>{[...dimensionLinks, knowledgeLinks.fasetter, knowledgeLinks.tolkning].map(link => <li key={link.href}><Link href={link.href}>{link.label}<span aria-hidden="true">→</span></Link></li>)}</ul>
    </section>
    <section className={s.section} aria-labelledby="short-tests">
      <p className={s.kicker}>Tre gratis snabbtester</p>
      <h2 id="short-tests">Börja med <em>en fråga.</em></h2>
      <p className={s.lead}>Välj det du är nyfiken på. Varje snabbtest ger dig tre saker att fundera på efter tolv svar. De är fristående reflektionsövningar med egna frågor.</p>
      <ul className={s.knowledgeGrid}>{[explore.social, explore.profile, explore.strengths].map(link => <li key={link.href}><Link href={link.href}>{link.label}<span aria-hidden="true">→</span></Link></li>)}</ul>
      <Link href={explore.self.href} className={s.textLink}>Pröva en övning i självkännedom →</Link>
    </section>
    <section id="fragor" className={s.faq}><h2>Vanliga frågor</h2>{faq.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}<Start/></section>
  </Shell>;
}
