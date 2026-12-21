import Link from "next/link";
import type { ReactNode } from "react";
import { AREAS, PRICE, type Teaser } from "./types";
import { Hexagon } from "./Charts";
import Icon, { type IconName } from "./Icon";
import Reference from "./Reference";
import s from "./iq2.module.css";
import u from "./testUx.module.css";
import cta from "./cta.module.css";

const contents: {icon:IconName;title:string;description:string}[] = [
  {icon:"chart",title:"Ditt IQ-estimat",description:"Modellbaserat estimat och percentil."},
  {icon:"hexagon",title:"Din kognitiva signatur",description:"Sex individuella delresultat."},
  {icon:"spark",title:"Dina kognitiva styrkor",description:"Se vilka områden du presterade bäst inom."},
  {icon:"memory",title:"Din arbetsminnesprofil",description:"Fördjupning i din minnesprestation."},
  {icon:"file",title:"Din personliga rapport",description:"PDF och personliga delningskort."},
];
const exampleAxes=AREAS.map((area,i)=>({area,correct:[6,5,7,4,6,5][i],answered:8,total:8,interrupted:0}));

export default function Paywall({teaser,commerce,review,attemptId,onCheckout,onRestart,busy,error,reviewActions}:{teaser?:Teaser;commerce:boolean;review:boolean;attemptId:string;onCheckout:()=>void;onRestart:()=>void;busy:boolean;error?:ReactNode;reviewActions?:ReactNode}) {
  const eligible=teaser?.eligible===true;
  const buy=(secondary=false)=><button className={`${s.button} ${cta.sweep} ${u.primaryAction}`} disabled={busy} onClick={onCheckout}><Icon name="lock"/>{secondary?`Lås upp min rapport – ${PRICE} kr`:"Lås upp min intelligensprofil"}</button>;
  return <div data-iq2-flow className={`${s.root} ${s.dark} ${u.darkPage}`}><main className={u.paywallPage}>
    <header className={u.analysisComplete}><span className={u.completeIcon}><Icon name="check"/></span><p className={u.darkKicker}>ANALYS SLUTFÖRD</p><h1>{eligible?"Din intelligensprofil är klar.":"Ditt test är avslutat."}</h1><p>{teaser?.answered??0} genomförda uppgifter · {teaser?.areas??0} kognitiva dimensioner</p></header>
    {eligible?<>
      <div className={u.resultGrid}>
        <div className={u.resultVisual}>
          <section className={u.lockedIq} aria-label="Låst IQ-estimat"><h2>Ditt IQ-estimat</h2><div className={u.lockedValue} aria-hidden="true"><span>???</span><div><Icon name="lock"/></div></div><p>Ditt individuella estimat finns i rapporten.</p></section>
          <figure className={u.profilePreview} aria-label="Exempel på kognitiv profil"><Hexagon axes={exampleAxes}/><figcaption>Exempel på kognitiv profil – inte ditt resultat.</figcaption></figure>
        </div>
        <section className={u.purchasePanel}><p className={u.darkKicker}>DIN FULLSTÄNDIGA RAPPORT</p><div className={u.purchasePrice}>{PRICE} <span>kr</span></div><p className={u.priceCopy}>Engångsbetalning · Inget abonnemang</p>
          <p className={u.methodDisclosure}>IQ-estimatet och percentilen är modellbaserade. Testet är ännu inte befolkningsnormerat. <Link href="/iq-test/fordjupning">Läs mer om vår metodik.</Link></p>
          {commerce?<><p className={u.purchaseConsent}>Genom köpet godkänner du att din rapport behandlas för leverans enligt <Link href="/integritet">integritetspolicyn</Link> och <Link href="/villkor">köpvillkoren</Link>.</p>{review&&<p className={u.reviewFlag}>Stripe-testbetalning · Sandlåda</p>}{buy()}<p className={u.actionFine}>Omedelbar tillgång · PDF ingår</p></>:<p className={u.introNotice}>{review?"Stripe-testbetalning är inte konfigurerad.":"Förhandsversion: försäljningen är stängd i väntan på godkänd lansering."}</p>}
          {reviewActions}{error}
        </section>
      </div>
      <section className={u.reportContents}><h2>Upptäck mer än ditt IQ</h2><div className={u.contentRows}>{contents.map(item=><div className={u.contentRow} key={item.title}><span className={u.ruleIcon}><Icon name={item.icon}/></span><div><h3>{item.title}</h3><p>{item.description}</p></div></div>)}</div>{commerce&&<div className={u.secondPurchase}>{buy(true)}<p className={u.actionFine}>Omedelbar tillgång · PDF ingår</p></div>}</section>
      <p className={u.observation}>{teaser?.observation}</p>
    </>:<section className={u.ineligible}><h2>Otillräckligt underlag för IQ-estimat</h2><p>{teaser?.observation}</p><p>Underlaget är för litet eller tekniskt stört. Köp av IQ-rapport är därför inte tillgängligt för detta försök.</p>{error}</section>}
    <footer className={u.wallFooter}>{!review&&<Link href="/mina-sidor">Öppna ett tidigare köp</Link>}<Link href="/iq-test/fordjupning">Metodik</Link><Link href="/integritet">Integritet</Link><Link href="/villkor">Köpvillkor</Link><button className={`${s.button} ${s.secondary}`} onClick={onRestart} disabled={busy}>Gör ett nytt test</button><p>Frågorna återkommer. Övning kan påverka resultatet.</p></footer>
    {!review&&<div className={u.referenceArea}><Reference attemptId={attemptId}/></div>}
  </main></div>;
}
