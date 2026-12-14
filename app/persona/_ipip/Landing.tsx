import Image from "next/image";
import Link from "next/link";
import { offer,title,description } from "./settings";
import Shell from "./Shell";
import { Start } from "./Start";
import Sample,{ Contents } from "./Sample";
import s from "./persona.module.css";

const faq=[
  ["Vad får jag utan att betala?","Efter alla 120 svar ser du dina fem dimensioner, en kort sammanfattning och en personlig insikt. Du behöver inget konto eller betalkort."],
  ["Hur lång tid tar personlighetstestet?", "Räkna preliminärt med "+offer.minutes+" minuter. Tiden är en uppskattning och du kan ta pauser."],
  ["Kan jag hoppa över en fråga?","Ja. Du får tillbaka överhoppade frågor på slutet. Vi räknar bara en fullständig profil när alla 120 har svar. Du kan alltid avstå från att svara."],
  ["Hur sparas mina svar?","Du väljer om utkastet får sparas i den här webbläsaren. Andra som använder samma webbläsare kan i så fall se det. Du kan radera utkastet i testet. Vid köp behöver vi ditt samtycke för att lagra svaren krypterat och leverera rapporten."],
  ["Hur får jag premiumrapporten?","Efter verifierad betalning öppnar du rapporten på Mina sidor och hämtar din PDF där. Du får även ett mejl med instruktioner. Gäståtkomst gäller i högst sju dagar från påbörjat köp. Du kan välja att spara rapporten på ditt konto."],
  ["Hur ska jag tolka resultatet?","Siffrorna visar hur du har beskrivit dig själv. Små skillnader är osäkra. Det finns ingen gemensam poäng för din personlighet och inga svenska befolkningsnormer används. Testet ger ingen diagnos."],
] as const;

export default function PersonaLanding(){
  return <Shell>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({
      "@context":"https://schema.org","@type":"WebPage",name:title,description,url:offer.url,inLanguage:"sv-SE",
      about:{"@type":"Thing",name:"Femfaktormodellen"},isPartOf:{"@type":"WebSite",name:"Relationsvarning",url:"https://www.relationsvarning.se/"}
    })}}/>
    <section className={s.hero}>
      <div>
        <p className={s.kicker}>Personlighetstest &nbsp; / &nbsp; Big Five</p>
        <h1>Upptäck fler<br/>sidor av <em>dig själv.</em></h1>
        <p className={s.lead}>Vad får dig att ta initiativ, söka närhet eller behöva en paus? Persona visar hur dina personlighetsdrag samspelar i relationer, i arbetet och under press.</p>
        <Start more/>
        <p className={s.fine}>Kostnadsfritt grundresultat. Valfri premiumrapport för {offer.sek} kr.</p>
      </div>
      <Image priority unoptimized src="/persona/profil.svg" width={640} height={610} alt="" className={s.art}/>
    </section>
    <dl className={s.facts}>{[["120","påståenden"],["5","dimensioner"],["30","fasetter"],[offer.minutes+" min","preliminär tid"]].map(([value,label])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    <section id="rapport" className={s.section}>
      <p className={s.kicker}>Se ett utdrag ur rapporten</p>
      <h2>Vad döljer sig bakom siffrorna?</h2>
      <p className={s.lead}>Två personer kan få samma poäng för extraversion. Den ena tycker om stora sällskap. Den andra tar gärna ledningen, helst i en liten grupp. Fasetterna visar skillnaden.</p>
      <Sample/>
      <Link href="/persona/dev-ipip" className={s.textLink}>Läs hela exempelrapporten ↗</Link>
    </section>
    <section className={s.band}><div className={s.split}>
      <div><p className={s.kicker}>Persona Premium</p><h2>Nio kapitel om din vardag</h2>
        <p>Se hur dina svar hänger ihop, vilka sidor du kan dra nytta av och vad du kan pröva nästa gång ett samtal kör fast. Läs på mobilen eller spara rapporten som PDF.</p>
        <p><strong>{offer.sek} kr</strong> &nbsp; Engångsbetalning efter testet</p><Start/></div>
      <Contents/>
    </div></section>
    <section className={s.split} id="metod">
      <div><p className={s.kicker}>Metoden</p><h2>Femfaktormodellen på svenska</h2></div>
      <div><p>Persona utgår från John A. Johnsons IPIP-NEO-120. Du tar ställning till korta påståenden om hur du brukar tänka, känna och agera. Varje svar bidrar till en av 30 fasetter.</p>
        <p>Sex fasetter bildar en dimension. Tillsammans beskriver de extraversion, öppenhet, samvetsgrannhet, tillmötesgående och emotionell reaktivitet.</p>
        <p>Den svenska arbetsöversättningen är under granskning och har ännu inte validerats. Tolkningarna ger underlag för egen reflektion.</p>
        <a className={s.textLink} href="https://doi.org/10.1016/j.jrp.2014.05.003" rel="noreferrer">Läs Johnsons originalstudie ↗</a></div>
    </section>
    <section id="fragor" className={s.faq}><h2>Vanliga frågor</h2>{faq.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}<Start/></section>
  </Shell>;
}
