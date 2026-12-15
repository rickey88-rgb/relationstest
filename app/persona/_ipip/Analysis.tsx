import { useEffect, useRef, useState, type CSSProperties } from "react";
import Fingerprint from "./Fingerprint";
import { domainCodes, type Profile } from "./score";
import { palette } from "./visuals";
import s from "./analysis.module.css";

const duration = 5000;
const stages = [
  [0, "Vi samlar dina 120 svar"],
  [1400, "Vi väger samman 30 delområden"],
  [2800, "Vi jämför dina fem dimensioner"],
  [4100, "Din första insikt är klar"],
] as const;

export default function Analysis({profile, onDone}:{profile:Profile; onDone:()=>void}) {
  const [stage, setStage] = useState(0);
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    title.current?.focus({preventScroll:true});
    const timers = stages.slice(1).map(([time],i) => window.setTimeout(()=>setStage(i+1),time));
    timers.push(window.setTimeout(onDone,duration));
    return () => timers.forEach(t=>window.clearTimeout(t));
  },[onDone]);
  return <section className={s.scene} style={{"--duration":duration+"ms"} as CSSProperties}>
    <div className={s.seal} aria-hidden="true">
      <svg viewBox="-180 -180 360 360" fill="none">
        <circle r="160" stroke="#deded0" strokeWidth=".7"/>
        <g className={s.hand}><circle cy="-160" r="8" fill="#dfab67" opacity=".24"/><circle cy="-160" r="4" fill="#b57833"/></g>
        <g className={s.ridges}>
          {Array.from({length:24},(_,i)=><ellipse key={i} rx="79" ry="115" transform={`rotate(${i*7.5})`}
            stroke={i%3?"#147164":"#ba8749"} strokeWidth=".95" opacity=".62"/>)}
        </g>
        {domainCodes.map((code,d)=>{
          const scale=profile.dimensions[code].scale;
          return <g key={code} transform={`rotate(${d*72-36})`} fill={palette[code][0]}>
            {Array.from({length:6},(_,f)=><g key={f} transform={`rotate(${f*12+6})`}>
              {[0,1,2,3].map(i=><circle key={i} className={s.answer} r="1.85" cy="-147"
                transform={`rotate(${(i-1.5)*2.65})`} style={{animationDelay:(d*24+f*4+i)*10+"ms"}}/>)}
              <rect className={s.group} x="-1.2" y="-139" width="2.4" height="8" rx="1.2"
                style={{animationDelay:1300+(d*6+f)*36+"ms"}}/>
            </g>)}
            <g stroke={palette[code][0]} strokeWidth="4" strokeLinecap="round" fill="none" transform="rotate(-88)">
              <circle r="123" pathLength="360" strokeDasharray="68 292" opacity=".12"/>
              {scale>0&&<circle r="123" pathLength="360" strokeDasharray="360 360" strokeDashoffset={360-scale*.68}
                className={s.arc} style={{animationDelay:2550+d*135+"ms"}}/>}
            </g>
          </g>;
        })}
      </svg>
      <Fingerprint size={90}/>
    </div>
    <h1 ref={title} tabIndex={-1}>Din profil <em>tar form.</em></h1>
    <div role="status" aria-atomic="true" className={s.status}><span key={stage}>{stages[stage][1]}</span></div>
    <div aria-hidden="true" className={s.line}/>
  </section>;
}
