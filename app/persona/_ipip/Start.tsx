"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { metric } from "./metrics";
import { readDraft } from "./draft";
import s from "./persona.module.css";
export function Start({more=false}:{more?:boolean}){
  const [label,setLabel]=useState("Starta testet");
  useEffect(()=>{
    function refresh(){
      const d=readDraft();
      setLabel(d?.result?"Visa mitt resultat":d?"Fortsätt testet":"Starta testet");
    }
    refresh();window.addEventListener("pageshow",refresh);
    return ()=>window.removeEventListener("pageshow",refresh);
  },[]);
  return <div className={s.actions}>
    <Link href="/persona/test" className={s.primary} onClick={()=>metric("persona_start_click")}>{label}<span aria-hidden="true">→</span></Link>
    {more&&<a href="#rapport" className={s.secondary} onClick={()=>metric("persona_more_click")}>Inte övertygad?</a>}
  </div>;
}
