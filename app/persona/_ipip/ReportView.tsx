"use client";
import { useState } from "react";
import type { Bar, Block, Report } from "./report";
import { groups, guide, hue, letters, note, rounded, shortTitle, takeaways, title } from "./visuals";
import { Radar, color } from "./Radar";
import Fingerprint from "./Fingerprint";
import s from "./persona.module.css";
import v from "./premium.module.css";

function Gauge({bar}:{bar:Bar}){
  return <div className={v.gauge} style={color(bar)} aria-hidden="true"><i style={{left:bar.scale+"%"}}/></div>;
}
function Pair({block}:{block:Block}){
  const [a,b]=block.bars!;
  return <div className={v.pair}>
    <div>{[a,b].map(x=><div key={x.code} style={color(x)}><span>{x.name}</span><b>{rounded(x)}</b></div>)}</div>
    <svg viewBox="-4 -7 108 42" aria-hidden="true">
      {[0,25,50,75,100].map(x=><path key={x} d={"M"+x+" -4V32"} stroke={x===50?"#93afa5":"#e0e8e4"} strokeWidth=".5"/>)}
      <path d="M0 0H100M0 28H100" stroke="#b2c7bf" strokeWidth=".65"/>
      <line x1={a.scale} y1={0} x2={b.scale} y2={28} stroke="#7e9c94" strokeWidth="1" strokeDasharray="2,2"/>
      {[a,b].map((x,i)=><circle key={x.code} cx={x.scale} cy={i*28} r="3.1" fill={hue(x)[0]} stroke="#fff" strokeWidth=".9"/>)}
    </svg>
  </div>;
}
function MapView({report}:{report:Report}){
  const grouped=groups(report);
  return <>
    <div className={v.map}><h3>Din personlighetskarta</h3><span>0 &nbsp; / &nbsp; 50 &nbsp; / &nbsp; 100</span>
      {grouped.map(({d,items})=><div key={d.code} style={color(d)}>
        <a href={"#del-"+d.code}>{d.name} ↓</a>
        {items.map(({bars,title})=><div key={title}><span>{title}</span><Gauge bar={bars![0]}/><b>{rounded(bars![0])}</b></div>)}
      </div>)}
    </div>
    {grouped.map(({d,items})=><div key={d.code} className={v.group} id={"del-"+d.code} style={color(d)}>
      <p className={v.eyebrow}>{d.name} &nbsp; / &nbsp; Sex delområden</p>
      {items.map(({title,bars,body,note})=><div key={title}>
        <div><h3>{title}</h3><div className={v.score}><Gauge bar={bars![0]}/><b>{rounded(bars![0])}</b></div></div>
        <div><p>{body}</p><p>{note}</p></div>
      </div>)}
    </div>)}
  </>;
}
export default function ReportView({report:r}:{report:Report}){
  const [busy,setBusy]=useState(false),[error,setError]=useState(false);
  async function save(brief=false){
    setBusy(true);setError(false);
    try {
      const {pdf}=await import("./pdf");
      const file=await pdf(r,brief);
      file.save(brief?"Persona-min-profil.pdf":"Persona-min-rapport.pdf");
    } catch {setError(true);}
    finally{setBusy(false);}
  }
  const download=(brief=false)=><>
    <button className={s.primary} type="button" disabled={busy} onClick={()=>save(brief)}>{busy?"Skapar PDF…":brief?"Spara sammanfattningen som PDF ↓":"Hämta PDF ↓"}</button>
    {error&&<p role="alert">Det gick inte att skapa filen. Försök igen.</p>}
  </>;
  const bars=r.overview.bars;
  return <article className={s.report+" "+v.book}>
    <header className={s.cover+" "+v.hero}>
      <div><p className={s.kicker}><Fingerprint/> Persona &nbsp; / &nbsp; Big Five{r.sample?" / Fiktivt exempel":""}</p>
        <h1>Din personliga rapport</h1><p>{r.summary}</p>{download()}</div>
      <div className={v.illustration}><Radar bars={bars}/></div>
    </header>
    <div className={s.reportBody}>
      <nav className={v.nav} aria-label="Rapportens kapitel"><ol>{[...r.sections.map(q=>q.title),title,"Din profil i korthet"].map((name,i)=><li key={name}><a href={"#kapitel-"+i}><b>{letters[i]??"→"}</b> {name}</a></li>)}</ol></nav>
      <p className={s.fine}>{guide} {note}</p>
      {r.sections.map(({title,intro,blocks},i)=><section id={"kapitel-"+i} key={title}>
        <p className={s.kicker}>Kapitel {letters[i]}</p>
        <h2>{title}</h2><p>{intro}</p>
        {i===0&&<><Radar bars={bars}/><div className={v.domains}>{blocks.map(b=><div key={b.title} style={color(b.bars![0])}><b>{b.title}</b><p>{b.body}</p></div>)}</div></>}
        {i===1&&<MapView report={r}/>}
        {i>1&&<div className={i===2||i===3?v.highlights:v.entries}>{blocks.map((b,n)=><div key={n} style={b.bars?color(b.bars[0]):undefined}>
          {b.bars?.length===1&&<p className={v.tag}>{i===2?b.bars[0].name:"Att pröva"} · {rounded(b.bars[0])} av 100</p>}
          {b.open&&<p className={v.tag}>En öppen fråga</p>}
          <h3>{b.title}</h3>
          {b.bars?.length===2&&<Pair block={b}/>}
          <p>{b.body}</p>{b.note&&<p className={v.note}>{b.note}</p>}
        </div>)}</div>}
      </section>)}
      <section id="kapitel-9" className={v.essay}><p className={s.kicker}>Avslutande kapitel</p>
        <h2>{title}</h2>{r.portrait.map((p,i)=><p key={i}>{p}</p>)}
      </section>
      <section id="kapitel-10" className={v.brief}>
        <p className={s.kicker}><Fingerprint/>{r.sample?"Fiktivt exempel":"Personlig sammanfattning"}</p>
        <h2>{shortTitle}</h2><p>{r.summary}</p>
        <Radar bars={bars}/>
        <div className={v.summary}>{takeaways(r).map(t=><div key={t.name}><b>{t.name}</b>{t.items.map(text=><p key={text}>{text}</p>)}</div>)}</div>
        {download(true)}
      </section>
      <small>Johnsons IPIP-NEO-120 · {r.questionVersion} · {r.scoringVersion} · {r.reportVersion}</small>
    </div>
  </article>;
}
