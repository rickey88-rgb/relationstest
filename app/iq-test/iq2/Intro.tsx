import Link from "next/link";
import type { ReactNode } from "react";
import Icon, { type IconName } from "./Icon";
import s from "./iq2.module.css";
import u from "./testUx.module.css";
import cta from "./cta.module.css";

const facts: {value:string;label:string;icon:IconName}[] = [
  {value:"48",label:"Uppgifter",icon:"grid"},
  {value:"6",label:"Kognitiva dimensioner",icon:"hexagon"},
  {value:"35 min",label:"Maximal testtid",icon:"clock"},
];
const instructions: {heading:string;icon:IconName;rules:string[]}[] = [
  {heading:"Fokusera på uppgiften",icon:"focus",rules:["Svara själv, utan hjälpmedel.","Ett valt svar sparas direkt. Du kan inte gå tillbaka."]},
  {heading:"Minnesmoment",icon:"memory",rules:["Visningen börjar först när du trycker på Starta.","Stanna i fliken under visningen."]},
  {heading:"Tid och svar",icon:"clock",rules:["Testet avslutas efter 35 minuter. Tiden fortsätter vid omladdning och nätverksavbrott.","Obesvarade frågor räknas som fel. Ingen tidsbonus eller extra tidsbestraffning."]},
  {heading:"Underlag för estimat",icon:"shield",rules:["Minst 36 besvarade frågor och minst fyra svar i fem områden krävs.","Inga tekniskt avbrutna minnesmoment för IQ-estimat."]},
];

export default function Intro({preview,review,consent,onConsent,onStart,busy,error}:{preview:boolean;review:boolean;consent:boolean;onConsent:(value:boolean)=>void;onStart:()=>void;busy:boolean;error?:ReactNode}) {
  return <div data-iq2-flow className={`${s.root} ${s.dark} ${u.darkPage}`}><main className={u.introPage}>
    <header className={u.introBrand}><Link href={preview?"/iq-test/ny":"/iq-test"}>← Om IQ-testet</Link><span>RELATIONSVARNING / IQ</span></header>
    <div className={u.introLayout}>
      <section className={u.introLead}><p className={u.darkKicker}>IQ 2.0</p><h1>Redo att utmana<br className={u.desktopBreak}/> ditt tänkande?</h1><p className={u.introDescription}>Välj en lugn plats där du kan fokusera ostört.</p>
        <div className={u.factCards}>{facts.map(fact=><div className={u.factCard} key={fact.label}><Icon name={fact.icon}/><strong>{fact.value}</strong><span>{fact.label}</span></div>)}</div>
      </section>
      <section className={u.introRules} aria-label="Så går testet till">{instructions.map(item=><div className={u.rule} key={item.heading}><span className={u.ruleIcon}><Icon name={item.icon}/></span><div><h2>{item.heading}</h2><ul>{item.rules.map(rule=><li key={rule}>{rule}</li>)}</ul></div></div>)}</section>
      <section className={u.introActions}>
        <p className={u.introNotice}>{review?"Skyddad förhandsversion. Använd testbetalning eller intern upplåsning.":preview?"Förhandsversion. Köp öppnas först efter godkänd lansering.":"Gratis att genomföra. Fullständig analys inklusive IQ-estimat kostar 79 kr som engångsbetalning."}</p>
        <p className={u.privacyCopy}>Dina svar behandlas för test och rapportåtkomst. <Link href="/integritet">Läs om integritet</Link>.</p>
        {review?<p className={u.privacyCopy}>QA-försök lagras separat och ingår inte i kalibrering eller kundstatistik.</p>:<label className={u.consent}><input type="checkbox" checked={consent} onChange={event=>onConsent(event.target.checked)}/><span>Frivilligt: spara mina testsvar för intern kalibrering i högst 180 dagar. Det påverkar inte resultatet eller köpet. <Link href="/iq-test/fordjupning#kalibrering">Läs om lagring och återkallelse</Link>.</span></label>}
        {error}<button className={`${s.button} ${cta.sweep} ${u.primaryAction}`} onClick={onStart} disabled={busy}>{busy?"Startar…":"Starta testet"}</button>
        <p className={u.actionFine}><Icon name="clock"/> Timern startar när du trycker på knappen.</p>
      </section>
    </div>
  </main></div>;
}
