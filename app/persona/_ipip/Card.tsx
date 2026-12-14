"use client";
import { useEffect, useRef, useState } from "react";
import type { Overview } from "./overview";
import { metric } from "./metrics";
import s from "./persona.module.css";

function draw(canvas:HTMLCanvasElement,result:Overview,selected:string[]){
  const ctx=canvas.getContext("2d");
  if(!ctx)return;
  ctx.fillStyle="#113c40";ctx.fillRect(0,0,1080,1440);
  ctx.strokeStyle="#66918a";ctx.lineWidth=2;
  for(let n=0;n<18;n++){
    ctx.beginPath();ctx.ellipse(915-n*9,85+n*5,157+n*4,235,.47,0,Math.PI*2);ctx.stroke();
  }
  ctx.fillStyle="#f1c48b";ctx.font="bold 35px Arial";ctx.fillText("P E R S O N A",82,114);
  let y=300;
  const paragraph=(text:string,size:number,family:string,color:string)=>{
    ctx.fillStyle=color;ctx.font=size+"px "+family;
    let line="";
    for(const word of text.split(" ")){
      if(ctx.measureText(line+" "+word).width>915){ctx.fillText(line,82,y);y+=size*1.29;line="";}
      line+=(line?" ":"")+word;
    }
    ctx.fillText(line,82,y);y+=size*1.29;
  }
  paragraph(result.insight.title,63,"Georgia","#fff6e6");
  y+=20;paragraph(result.insight.text,38,"Arial","#e0eae4");
  const bars=result.bars.filter(b=>selected.includes(b.code));
  y=Math.max(y+55,836);
  for(const b of bars){
    ctx.font="32px Arial";ctx.fillStyle="#fff6e6";ctx.fillText(b.name,82,y);ctx.fillText(String(Math.round(b.scale)),938,y);
    ctx.fillStyle="#497071";ctx.fillRect(82,y+21,914,8);ctx.fillStyle="#f1c48b";ctx.fillRect(82,y+21,b.scale*9.14,8);y+=86;
  }
  ctx.font="28px Arial";ctx.fillStyle="#f1c48b";ctx.fillText("Relationsvarning.se/persona",82,1351);
  if(bars.length)ctx.fillText("Skalpoäng 0–100",764,1351);
}
export default function Card({result}:{result:Overview}){
  const [open,setOpen]=useState(false),[selected,setSelected]=useState<string[]>([]),[message,setMessage]=useState("");
  const ref=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{if(open&&ref.current)draw(ref.current,result,selected);},[open,selected,result]);
  async function exportImage(share:boolean){
    if(!ref.current)return;
    try{
      const data=await new Promise<Blob>((resolve,reject)=>ref.current!.toBlob(b=>b?resolve(b):reject(),"image/png"));
      const file=new File([data],"Persona.png",{type:"image/png"});
      if(share&&navigator.canShare?.({files:[file]})){
        await navigator.share({files:[file]});metric("persona_share_native");setMessage("Bilden lämnades till din valda app.");return;
      }
      const url=URL.createObjectURL(data);
      const a=document.createElement("a");a.href=url;a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
      metric("persona_share_save");setMessage(share?"Direktdelning saknas här. Bilden sparas i stället.":"Bilden är klar för nedladdning.");
    }catch(e){if(!(e instanceof DOMException&&e.name==="AbortError"))setMessage("Kunde inte dela. Prova Spara bild.");}
  }
  return <section className={s.card}>
    <button className={s.textLink} aria-expanded={open} onClick={()=>{if(!open)metric("persona_share_preview");setOpen(!open);}}>{open?"Stäng resultatkortet":"Skapa ett resultatkort att dela ↗"}</button>
    {open&&<div className={s.sample}>
      <canvas width="1080" height="1440" role="img" aria-label={"Resultatkort med din insikt och "+selected.length+" valda skalor"} ref={ref}/>
      <div><h3>Välj vad du vill visa</h3><p>Kortet visar insikten ovan och de skalor du väljer. Bilden skapas på din enhet. Den som får den kan spara den.</p>
        <fieldset><legend>Lägg till skalpoäng</legend>
          {result.bars.map(b=><label key={b.code}><input type="checkbox" checked={selected.includes(b.code)} onChange={e=>{
            setSelected(e.target.checked?[...selected,b.code]:selected.filter(c=>c!==b.code));setMessage("");
          }}/>{b.name}</label>)}
        </fieldset>
        <div className={s.actions}><button className={s.primary} onClick={()=>void exportImage(false)}>Spara bild</button>
        <button className={s.secondary} onClick={()=>void exportImage(true)}>Dela bild</button></div>
        <p role="status">{message}</p>
      </div>
    </div>}
  </section>;
}
