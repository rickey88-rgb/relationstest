import type { CSSProperties } from "react";
import type { Bar } from "./report";
import { abbr, hue, point, polygon, rounded } from "./visuals";
import v from "./premium.module.css";

export const color=(bar:Bar)=>({"--color":hue(bar)[0],"--tint":hue(bar)[1]} as CSSProperties);
export function Radar({bars,preview=false}:{bars:Bar[];preview?:boolean}){
  return <div className={preview?v.radar+" "+v.preview:v.radar}>
    <svg viewBox="0 0 200 200" role="img" aria-label="Personlighetsradar. Mittpunkten i figuren är noll och ytterkanten är 100. Värdena finns också i listan.">
      <circle cx="100" cy="100" r="87" fill="#ffffff" fillOpacity=".53"/>
      {[100,75,50,25].map(n=><polygon key={n} points={polygon(bars,n).join(" ")} fill={n===50?"#edf3ea":"none"} stroke={n===50?"#85a39b":"#c7d7cf"} strokeWidth=".66"/>)}
      {bars.map((b,i)=><line key={b.code} x1={100} y1={100} x2={point(i,75)[0]} y2={point(i,75)[1]} stroke="#adc1b7" strokeWidth=".55"/>)}
      <polygon points={polygon(bars).join(" ")} stroke="#154d48" strokeLinejoin="round" strokeWidth="1.7" fill="#388f80" fillOpacity=".29"/>
      {bars.map((b,i)=>{
        const [x,y]=point(i,89),[cx,cy]=point(i,b.scale*.75);
        return <g key={b.code} fill={hue(b)[0]}>
          <circle cx={x} cy={y} r={8}/><text x={x} y={y+3} textAnchor="middle" fill="#fff" fontSize="8.5" fontWeight="bold">{abbr[i]}</text>
          <circle cx={cx} cy={cy} r="3.1" stroke="#fff" strokeWidth="1.1"/>
        </g>;
      })}
    </svg>
    <div>{bars.map((b,i)=><div key={b.code} style={color(b)}><i>{abbr[i]}</i><span>{b.name}</span><b>{rounded(b)}</b></div>)}
      <p>Skalpoäng &nbsp; / &nbsp; 0–100</p></div>
  </div>;
}
