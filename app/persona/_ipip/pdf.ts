import { jsPDF } from "jspdf";
import { explanation } from "./overview";
import type { Bar, Block, Report } from "./report";

const ink="#123D3D", jade="#16655B", gold="#CC955B", paper="#FAF8F1", muted="#405D5B";
export async function pdf(report:Report){
  const doc=new jsPDF({unit:"mm",format:"a4",compress:true,putOnlyUsedFonts:true});
  doc.setProperties({title:"Persona | Din personliga rapport",author:"Relationsvarning.se"});
  let y=0;
  function text(value:string,size=11,color=ink,bold=false,serif=false){
    doc.setFont(serif?"times":"helvetica",bold?"bold":"normal").setFontSize(size).setTextColor(color);
    const lines:string[]=doc.splitTextToSize(value,164);
    doc.text(lines,23,y,{lineHeightFactor:1.36});
    y+=lines.length*size*0.49+2;
  }
  function line(at:number){doc.setDrawColor("#CCD9D3").setLineWidth(.3).line(23,at,187,at);}
  function chart(bars:Bar[],heading:string){
    for(const b of bars){
      doc.setFont("helvetica","bold").setFontSize(10).setTextColor(ink);
      doc.text(heading===b.name?"Skalpoäng":b.name,23,y);doc.text(String(Math.round(b.scale)),187,y,{align:"right"});
      doc.setFillColor("#DDE8E1").roundedRect(23,y+3,164,1.7,.8,.8,"F");
      if(b.scale>0)doc.setFillColor(jade).rect(23,y+3,1.64*b.scale,1.7,"F");
      doc.setFillColor(gold).circle(23+1.64*b.scale,y+3.85,1.5,"F");
      y+=13;
    }
  }
  function newPage(label:string){
    doc.addPage();
    doc.setFont("helvetica","bold").setTextColor(jade).setFontSize(9).text("P E R S O N A",23,16);
    doc.setFont("helvetica","normal").text(label,187,16,{align:"right"});
    line(22); y=36;
  }
  function block(b:Block){
    const height=(str:string|undefined,size:number,serif=false,bold=false)=>{
      doc.setFont(serif?"times":"helvetica",bold?"bold":"normal").setFontSize(size);
      return str?doc.splitTextToSize(str,164).length*size*.49+2:0;
    };
    const strength=b.opportunity&&(b.conditional?"Möjlighet vid högre poäng. ":"Möjlig styrka. ")+b.opportunity;
    const caution=b.caution&&(b.conditional?"Svårighet vid lägre poäng. ":"Möjlig utmaning. ")+b.caution;
    const required=height(b.title,16,true,true)+(b.bars?.length??0)*13+height(b.body,11)+height(strength,10)+height(caution,10)+height(b.note,10,false,true)+6;
    if(y+required>274)newPage(label);
    line(y-7);
    text(b.title,16,ink,true,true);
    if(b.bars)chart(b.bars,b.title);
    text(b.body);
    if(strength)text(strength,10,muted);
    if(caution)text(caution,10,muted);
    if(b.note)text(b.note,10,jade,true);
    y+=10;
  }
  doc.setFillColor(ink).rect(0,0,210,297,"F");
  for(let i=0;i<22;i++)doc.setDrawColor(i%4===0?gold:"#43746D").setLineWidth(.27).ellipse(171-i*1.6,49+i*1.2,54-i,73-i*1.75);
  y=30;text("P E R S O N A",13,paper,true);
  if(report.sample)text("Fiktivt exempel",10,"#F1CA92",true);
  y=119;text("Din personliga",38,paper,false,true);text("rapport",38,paper,false,true);
  y=178;text("Big Five    /    120 påståenden    /    30 fasetter",12,"#F1CA92",true);
  y=209;text(report.overview.summary,13,paper);
  y=271;text(report.sample?"Relationsvarning.se   /   Exempel med fiktiva svar":"Relationsvarning.se   /   Personligt exemplar",10,paper);
  newPage("Läsguide");y=44;text("Så läser du din profil",26,ink,false,true);
  y+=4;text(explanation);text("Du har svarat på den svenska arbetsversionen av Johnsons IPIP-NEO-120. Översättningen är under granskning. Se tolkningarna som underlag för reflektion. Testet ger ingen diagnos.");
  y+=12;
  const indexY=y;
  const starts:number[]=[];
  let label="";
  for(let i=0;i<report.sections.length;i++){
    const section=report.sections[i];
    label=String.fromCharCode(65+i)+"   /   "+section.title;
    newPage(label);starts.push(doc.getNumberOfPages());
    text(section.title,24,ink,false,true);text(section.intro,11,muted);y+=10;
    for(const b of section.blocks)block(b);
  }
  doc.setPage(2);y=indexY;
  for(let i=0;i<report.sections.length;i++){
    const section=report.sections[i];
    const n=starts[i];
    doc.setTextColor(ink).setFontSize(12).setFont("helvetica","normal");
    doc.textWithLink(String.fromCharCode(65+i)+"     "+section.title,23,y,{pageNumber:n});
    doc.text(String(n),187,y,{align:"right"});line(y+4);y+=13;
  }
  y=257;text(report.questionVersion+"   /   "+report.scoringVersion+"   /   "+report.reportVersion,8,muted);
  const pages=doc.getNumberOfPages();
  for(let i=2;i<=pages;i++){
    doc.setPage(i);line(280);doc.setFont("helvetica","normal").setTextColor(muted).setFontSize(9);
    doc.text(report.sample?"Relationsvarning.se   /   Fiktivt exempel":"Relationsvarning.se   /   Privat rapport",23,287);doc.text(i+"   /   "+pages,187,287,{align:"right"});
  }
  return doc;
}
