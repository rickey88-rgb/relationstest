"use client";
import { useState } from "react";
import type { Report } from "./report";
import { explanation } from "./overview";
import { Chart } from "./Chart";
import s from "./persona.module.css";

export default function ReportView({report}:{report:Report}){
  const [busy,setBusy]=useState(false),[error,setError]=useState(false);
  async function save(){
    setBusy(true);setError(false);
    try {
      const {pdf}=await import("./pdf");
      const file=await pdf(report);
      file.save("Persona-min-rapport.pdf");
    } catch {setError(true);}
    finally{setBusy(false);}
  }
  return <article className={s.report}>
    <header className={s.cover}>
      <p className={s.kicker}>Persona &nbsp; / &nbsp; Big Five{report.sample?" / Fiktivt exempel":""}</p>
      <h1>Din personliga rapport</h1>
      <p>{report.overview.summary}</p>
      <button className={s.primary} type="button" disabled={busy} onClick={save}>{busy?"Skapar PDF…":"Hämta PDF ↓"}</button>
      {error&&<p role="alert">Det gick inte att skapa filen. Försök igen eller välj Skriv ut i webbläsaren.</p>}
    </header>
    <div className={s.reportBody}>
      <nav aria-label="Rapportens kapitel"><ol>{report.sections.map(({title},i)=><li key={title}><a href={"#kapitel-"+i}>{String.fromCharCode(65+i)} &nbsp; {title}</a></li>)}</ol></nav>
      <p>{explanation} Rapporten är en självskattning och ger ingen diagnos. Den svenska arbetsöversättningen är under granskning.</p>
      {report.sections.map(({title,intro,blocks},i)=><section id={"kapitel-"+i} key={title}>
        <p className={s.kicker}>Kapitel {String.fromCharCode(65+i)}</p>
        <h2>{title}</h2><p>{intro}</p>
        {i===0&&<Chart bars={report.overview.bars} labels/>}
        {blocks.map((block,n)=><div key={n} className={s.reading}>
          <h3>{block.title}</h3>
          {block.bars&&(i!==0||n>4)&&<Chart bars={block.bars} heading={block.title}/>}
          <p>{block.body}</p>
          {block.opportunity&&<p><b>{block.conditional?"Möjlighet vid högre poäng":"Möjlig styrka"}</b> {block.opportunity}</p>}
          {block.caution&&<p><b>{block.conditional?"Svårighet vid lägre poäng":"Möjlig utmaning"}</b> {block.caution}</p>}
          {block.note&&<p className={s.note}>{block.note}</p>}
        </div>)}
      </section>)}
      <small>Johnsons IPIP-NEO-120 · {report.questionVersion} · {report.scoringVersion} · {report.reportVersion}</small>
    </div>
  </article>;
}
