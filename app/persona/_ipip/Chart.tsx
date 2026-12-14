import type { Bar } from "./report";
import s from "./persona.module.css";
export function Chart({bars,labels=false,heading}:{bars:Bar[];labels?:boolean;heading?:string}){
  return <div className={s.chart}>
    {bars.map(({name,scale})=><div key={name}>
      <div className={s.scaleName}><span>{heading===name?"Skalpoäng":name}</span><b>{Math.round(scale)}<span className={s.sr}> av 100</span></b></div>
      <div className={s.track} aria-hidden="true"><div style={{width:scale+"%"}}/></div>
    </div>)}
    {labels&&<div className={s.scaleFoot}><span>0</span><span>50</span><span>100</span></div>}
  </div>;
}
