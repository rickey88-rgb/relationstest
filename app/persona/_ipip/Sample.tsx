import { example } from "./example";
import { Chart } from "./Chart";
import { chapters } from "./settings";
import s from "./persona.module.css";
export default function Sample(){
  // Preserve the approved public excerpt independently of premium chapter ordering.
  const report=example(), facets=report.sections[1].blocks;
  const pair={
    title:"Variation och ordning",bars:["O4","C2"].map(code=>facets.find(b=>b.bars?.[0].code===code)!.bars![0]),
    body:"Du tycks vilja prova nya sätt och samtidigt ha ordning omkring dig. Ett experiment kan kännas lättare när materialet ligger på sin plats och det går att återgå till det gamla.",
    note:"Byt en del av en rutin under tre dagar och låt resten vara sig likt. Jämför tidsåtgång och hur lätt det var att börja."
  };
  return <div className={s.sample}>
    <div className={s.page}>
      <p className={s.kicker}>Grundresultat · Fiktivt exempel</p>
      <h3>Fem personlighetsdrag</h3>
      <Chart bars={report.overview.bars} labels/>
      <p className={s.fine}>Poängen visar en plats på skalan från 0 till 100. Ingen jämförelse med andra personer görs.</p>
    </div>
    <div className={s.page}>
      <p className={s.kicker}>Premium · Samma exempelprofil</p>
      <h3>{pair.title}</h3>
      <Chart bars={pair.bars}/>
      <p>{pair.body}</p><p className={s.note}>{pair.note}</p>
    </div>
  </div>;
}
export function Contents(){
  return <ol className={s.contents}>{chapters.map((c,i)=><li key={c}><b>{String.fromCharCode(65+i)}</b>{c}</li>)}</ol>;
}
