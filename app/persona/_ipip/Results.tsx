import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { usePaywallMeasurement } from "../../_analytics/useTestAnalytics";
import { metric } from "./metrics";
import { explanation, overview, previewFor } from "./overview";
import type { Profile } from "./score";
import { offer } from "./settings";
import { Chart } from "./Chart";
import Card from "./Card";
import Checkout from "./Checkout";
import s from "./persona.module.css";
import r from "./results.module.css";

export type Parts={sample:ReactNode;contents:ReactNode;preview:ReactNode};
type Props=Parts & {
  heading:RefObject<HTMLHeadingElement|null>;
  profile:Profile;
  answers:number[];
  saving:boolean;
};

export default function Results({heading,profile,answers,sample,contents,preview,saving}:Props){
  const [{result,hook}]=useState(()=>({result:overview(profile),hook:previewFor(profile)}));
  const seen=useRef(false);
  const paywall=usePaywallMeasurement("persona_test");
  useEffect(()=>{if(!seen.current){metric("free_result_view");seen.current=true;}},[]);
  const [opening,accent]=result.insight.title.split(". ");
  return <>
    <section className={r.overview}>
      <div className={r.insight}>
        <h1 className={r.label} ref={heading} tabIndex={-1}>Din personlighetsprofil</h1>
        <h2>{accent?<>{opening}. <em>{accent}</em></>:opening}</h2>
        <p className={s.lead}>{result.insight.text}</p>
        <a className={s.primary} href="#premium">Upptäck Persona Premium <span aria-hidden="true">↓</span></a>
      </div>
      <div className={r.graph}>
        <div className={r.legend}><h3>Dina fem dimensioner</h3><span>0–100</span></div>
        <Chart bars={result.bars} colored/>
        <p>{result.summary}</p>
        <details><summary>Så läser du dina poäng</summary><p>{explanation}</p></details>
      </div>
    </section>
    <section id="premium" ref={paywall} aria-labelledby="premium-title" className={r.premium}>
      <div className={r.banner}>
        <div className={r.hook}>
          <p className={r.label}>Persona Premium</p>
          <h2 id="premium-title">{hook.title} <em>{hook.accent}</em></h2>
          <p>{hook.text}</p>
          <strong>Tio kapitel · 30 delområden · Två&nbsp;PDF:er</strong>
          <a className={s.primary} href="#kop-rapport">Gå till köp · {offer.sek} kr <span aria-hidden="true">↓</span></a>
          <small>Engångsbetalning · Inget abonnemang</small>
        </div>
        {preview}
      </div>
      <div className={r.purchase}>
        <div className={r.benefits}>
          <h2>Tio kapitel om <em>dig.</em></h2>
          <dl>
            <div><dt>Din personlighetsradar</dt>
              <dd>Se dina fem dimensioner i en bild. Gå sedan vidare till kartan med personliga tolkningar av alla 30 delområden.</dd></div>
            <div><dt>När blir en styrka en blind fläck?</dt>
              <dd>Den fördjupade helhetsanalysen knyter ihop dina drag. Upptäck hur det du gör av vana kan uppfattas av andra.</dd></div>
            <div><dt>Råd du kan pröva redan i morgon</dt>
              <dd>Få konkreta förslag för relationer, arbete och återhämtning. Välj ett första steg och följ upp det med din tvåveckorsplan.</dd></div>
          </dl>
          <details className={r.chapters}><summary>Se alla tio kapitel</summary>{contents}</details>
        </div>
        <div className={s.checkout} id="kop-rapport">
          <p className={r.label}>Persona Premium</p>
          <h3>Din rapport för {offer.sek} kr</h3>
          <p>Betala en gång. Läs hela rapporten på Mina sidor eller ladda ned den som PDF.</p>
          <p><b>Din profil i korthet</b> ingår som en separat PDF med din radar och dina viktigaste insikter på en sida.</p>
          <Checkout answers={answers} saving={saving}/>
        </div>
      </div>
      <details className={r.example}>
        <summary>Se ett utdrag ur rapporten</summary>
        {sample}
        <a href="/persona/dev-ipip" target="_blank" rel="noreferrer" className={s.textLink}>Läs hela exempelrapporten i en ny flik ↗</a>
      </details>
    </section>
    <Card result={result}/>
  </>;
}
