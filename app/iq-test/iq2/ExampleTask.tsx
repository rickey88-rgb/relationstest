"use client";
import { useState } from "react";
import s from "./iq2.module.css";
export default function ExampleTask(){const [selected,setSelected]=useState<number|null>(null);return <div className={s.card}><p className={s.eyebrow}>ÖVNING · INGÅR INTE I TESTET</p><h3>Varje steg fördubblar talet och lägger till ett. Vad kommer efter 2, 5, 11, 23?</h3><div className={s.options}>{[46,47,48,49].map(v=><button className={s.option} key={v} aria-pressed={selected===v} onClick={()=>setSelected(v)}>{v}</button>)}</div>{selected!==null&&<p style={{marginTop:20}} role="status">{selected===47?"Rätt. ":"Prova regeln en gång till: "}23 × 2 + 1 = 47. Här är regeln uttryckligen given. I flera testuppgifter behöver du själv härleda den.</p>}</div>;}
