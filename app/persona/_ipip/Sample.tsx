import { example } from "./example";
import { Chart } from "./Chart";
import { chapters } from "./settings";
import s from "./persona.module.css";
export default function Sample(){
  const report=example(), pair=report.sections[8].blocks[0];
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
      <Chart bars={pair.bars!}/>
      <p>{pair.body}</p><p className={s.note}>{pair.note}</p>
    </div>
  </div>;
}
export function Contents(){
  return <ol className={s.contents}>{chapters.map((c,i)=><li key={c}><b>{String.fromCharCode(65+i)}</b>{c}</li>)}</ol>;
}
