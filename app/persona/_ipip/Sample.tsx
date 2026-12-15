import { cache } from "react";
import { example } from "./example";
import { Chart } from "./Chart";
import { Radar } from "./Radar";
import Fingerprint from "./Fingerprint";
import r from "./results.module.css";
import { letters, title, hue } from "./visuals";
import s from "./persona.module.css";

// Share the fictional report across the two server-rendered sales components.
const preview=cache(()=>example("variation"));
export default function Sample(){
  const report=preview();
  const pair=report.sections[8].blocks.find(b=>b.bars?.map(bar=>bar.code).join() === "E3,C6")!;
  return <div className={s.sample}>
    <div className={s.page+" "+s.radarPage}>
      <p className={s.kicker}>Fiktivt exempel · Kapitel A</p>
      <h3>Personlighetsradar</h3>
      <Radar bars={report.overview.bars} preview/>
    </div>
    <div className={s.page+" "+s.excerpt}>
      <p className={s.kicker}>Samma profil · Kapitel I</p>
      <h3>Initiativ och eftertanke</h3>
      <Chart bars={pair.bars!}/>
      <p className={s.kicker}>Ur helhetsanalysen · Kapitel J</p>
      <blockquote>”Du kan formulera det första förslaget långt innan du är färdig med din egen bedömning. För den som lyssnar låter det lätt som om du redan valt.”</blockquote>
      <p className={s.note}><b>Prova nästa gång</b> {pair.note}</p>
    </div>
  </div>;
}
export function Contents(){
  const chapters=[...preview().sections.map(section=>section.title),title];
  return <ol className={s.contents} aria-label="Premiumrapportens tio kapitel">{chapters.map((c,i)=><li key={c}><b>{letters[i]}</b>{c}</li>)}</ol>;
}


// A miniature of the two downloads, built from the same fictional profile as the excerpt.
export function ReportPreview(){
  const {bars}=preview().overview;
  return <a className={r.preview} href="/persona/dev-ipip" target="_blank" rel="noreferrer">
    <div className={r.sheets} aria-hidden="true">
      <div className={r.back}>
        <b>Din profil i korthet</b>
        {bars.map(bar=><div key={bar.code}>{bar.name}<i><span style={{background:hue(bar)[0],width:bar.scale+"%"}}/></i></div>)}
      </div>
      <div className={r.front}>
        <div><Fingerprint size={24}/>Persona</div>
        <b>Din personliga<br/><em>rapport</em></b>
        <Radar bars={bars} preview/>
      </div>
    </div>
    <span>Öppna en fiktiv exempelrapport ↗</span>
  </a>;
}
