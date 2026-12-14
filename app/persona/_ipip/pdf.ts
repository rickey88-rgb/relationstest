import { jsPDF } from "jspdf";
import type { Bar, Block, Report } from "./report";
import { abbr, groups, guide, hue, letters, note, point, polygon, rounded, shortTitle, takeaways, title } from "./visuals";

const ink="#133B3C",jade="#196457",gold="#E8BE81",paper="#FBF9F3",muted="#425E5A",
  pale="#E6EFE8",rule="#CBDAD2",white="#FFFFFF";
type Face="sans"|"bold"|"serif"|"italic";
export async function pdf(report:Report,brief=false) {
  const doc=new jsPDF({unit:"mm",format:"a4",compress:true,putOnlyUsedFonts:true,floatPrecision:4});
  const bars=report.overview.bars, sections=report.sections;
  doc.setProperties({title:brief?"Persona | Din profil i korthet":"Persona | Din personliga rapport",author:"Relationsvarning.se"});
  const face=(size:number,style:Face="sans")=>doc.setFont(style==="serif"||style==="italic"?"times":"helvetica",
    style==="bold"?"bold":style==="italic"?"italic":"normal").setFontSize(size);
  const measure=(s:string,w:number,size:number,style:Face="sans")=>face(size,style).splitTextToSize(s,w) as string[];
  function label(s:string,x:number,y:number,size=10,color=ink,style:Face="sans",align:"left"|"right"|"center"="left",max=176){
    face(size,style);
    const fit=Math.min(1,max/Math.max(.01,doc.getTextWidth(s)));
    face(size*fit,style).setTextColor(color).text(s,x,y,{align});
  }
  function para(s:string,x:number,y:number,w:number,size=11,color=ink,style:Face="sans",leading=1.38){
    const lines=measure(s,w,size,style);
    doc.setTextColor(color).text(lines,x,y,{lineHeightFactor:leading});
    return y+lines.length*size*.35278*leading;
  }
  function line(x:number,y:number,end:number,color=rule,width=.28){
    doc.setDrawColor(color).setLineWidth(width).line(x,y,end,y);
  }
  function box(x:number,y:number,w:number,h:number,bg=white,r=3){
    doc.setFillColor(bg).roundedRect(x,y,w,h,r,r,"F");
  }
  const dot=(x:number,y:number,r:number,c:string)=>doc.setFillColor(c).circle(x,y,r,"F");
  const background=(c:string)=>doc.setFillColor(c).rect(0,0,210,297,"F");
  function header(name:string){
    doc.addPage();background(paper);
    label("P E R S O N A",18,15,9,jade,"bold");
    label(name,192,15,9,muted,"sans","right");
    line(18,20,192);
  }
  function chapter(i:number,y=34){
    const s=sections[i];
    label("K A P I T E L     "+letters[i],18,y,9,jade,"bold");
    label(s.title,18,y+14,28,ink,"serif");
    return para(s.intro,18,y+24,174,11,muted);
  }
  function radar(x:number,y:number,size:number){
    const z=size/200, pos=(i:number,r:number)=>point(i,r).map(v=>v*z);
    const shape=(level?:number)=>{
      const points=polygon(bars,level);
      const [a,b]=points[0];
      doc.lines(points.slice(1).map(([m,n],i)=>[(m-points[i][0])*z,(n-points[i][1])*z]),
        x+a*z,y+b*z,[1,1],level?"S":"FD",true);
    };
    dot(x+size/2,y+size/2,z*88,white);
    for(const n of [100,75,50,25]){
      doc.setDrawColor(n===50?"#789C91":rule).setLineWidth(.25);shape(n);
    }
    bars.forEach((b,i)=>{
      const [dx,dy]=pos(i,75);
      doc.setDrawColor("#B4CCC0").setLineWidth(.22).line(x+size/2,y+size/2,x+dx,y+dy);
    });
    doc.saveGraphicsState();
    doc.setGState(doc.GState({opacity:.32,"stroke-opacity":1}));
    doc.setFillColor("#429582").setDrawColor("#124940").setLineWidth(z*1.7);shape();
    doc.restoreGraphicsState();
    bars.forEach((b,i)=>{
      const [cx,cy]=pos(i,.75*b.scale),[dx,dy]=pos(i,89);
      dot(x+cx,y+cy,z*4,white);dot(x+cx,y+cy,z*3,hue(b)[0]);
      dot(x+dx,y+dy,z*8,hue(b)[0]);
      label(abbr[i],x+dx,y+dy+3*z,23*z,white,"bold","center");
    });
  }
  function overview(y:number){
    box(18,y,174,87,pale,5);radar(20,y+1,85);
    bars.forEach((b,i)=>{
      const yy=y+15+i*13,[c]=hue(b);
      line(109,yy+4.4,184,"#BDCEC5");
      dot(112,yy-1.3,3.2,c);label(abbr[i],112,yy-.3,8.4,white,"bold","center");
      label(b.name,118,yy,11,ink,"sans","left",54);
      label(rounded(b),184,yy,15,c,"serif","right");
    });
    label("Skalpoäng   /   0–100",184,y+80,9,muted,"sans","right");
  }
  function gauge(b:Bar,x:number,y:number,width:number){
    line(x,y,x+width,"#A7BFB6",.45);
    line(x+width/2-.23,y,x+width/2+.23,"#809F95",3);
    const pos=x+width*b.scale/100;
    dot(pos,y,2,white);dot(pos,y,1.42,hue(b)[0]);
  }
  function pair([a,b]:Bar[],y:number){
    const x=121,w=61;
    for(const n of [0,.25,.5,.75,1])doc.setDrawColor(n===.5?"#A4B8AC":"#DCE5DD").setLineWidth(.24)
      .line(x+w*n,y-2.8,x+w*n,y+13.8);
    doc.setLineDashPattern([1,1],0).setDrawColor("#658E84").setLineWidth(.42)
      .line(x+w*a.scale/100,y,x+w*b.scale/100,y+11).setLineDashPattern([],0);
    [a,b].forEach((item,i)=>{
      const at=y+i*11;
      label(item.name,26,at+1.35,10.5,ink,"sans","left",70);
      label(rounded(item),111,at+1.35,12,hue(item)[0],"bold","right");
      gauge(item,x,at,w);
    });
  }
  const starts:number[]=[];
  if(!brief) {
    background(ink);
    for(let i=0;i<18;i++)doc.setDrawColor(i===10?gold:"#37635D").setLineWidth(.22).ellipse(171-i*1.4,41+i,69-i*1.6,92-i*1.9);
    label("P E R S O N A",18,24,12,paper,"bold");
    label(report.sample?"Fiktivt exempel":"Privat rapport",18,32,10,gold);
    label("Din personliga",18,76,44,paper,"serif");
    label("rapport",18,94,46,gold,"italic");
    label("BIG FIVE     /     120 SVAR     /     30 DELOMRÅDEN",18,111,10,paper,"bold");
    radar(54,118,102);
    line(18,226,192,"#829C8F");
    para(report.summary,18,238,167,16,paper,"serif");
    label("Relationsvarning.se",18,282,10,paper);
    label("IPIP-NEO-120",192,282,9,gold,"bold","right");
    header("Läsguide");
    label("Så läser du din profil",18,41,31,ink,"serif");
    para(guide,18,53,170,11);
    para(note,18,74,170,10,muted);
    label("I  R A P P O R T E N",18,103,10,jade,"bold");
    const start=(i:number)=>{starts[i]=doc.getNumberOfPages();};
    header("Profil   /   Fem dimensioner");start(0);chapter(0);
    overview(74);
    sections[0].blocks.forEach((b,i)=>{
      const y=175+i*20;
      line(18,y-6,192);
      label(b.title,18,y+1,12,hue(b.bars![0])[0],"bold","left",55);
      para(b.body,78,y+1,113,10.5);
    });
    header("Personlighetens 30 delområden");start(1);
    label("B    /    ÖVERSIKT",18,31,9,jade,"bold");
    label("Din personlighetskarta",18,44,28,ink,"serif");
    para(sections[1].intro,18,53,174,10.5,muted);
    const grouped=groups(report);
    grouped.forEach(({d,items},i)=>{
      const y=65+i*42,[color,tint]=hue(d);
      box(18,y,174,40,tint);
      label(d.name,23,y+5.9,10.6,color,"bold");
      for(const n of [0,50,100])label(String(n),98+n*.72,y+5.9,8,muted,"sans","center");
      items.forEach((b,j)=>{
        const f=b.bars![0],row=y+11.5+j*5;
        label(b.title,23,row,9.7,ink);
        gauge(f,98,row-1.2,72);
        label(rounded(f),186,row,9.7,color,"bold","right");
      });
    });
    for(const {d,items} of grouped)for(const half of [0,1]){
      const [color,tint]=hue(d);
      header("B   /   Personlighetens 30 delområden");
      label(d.name,18,38,27,ink,"serif");
      label("Del "+(half+1)+" av 2",192,37,10,color,"bold","right");
      box(18,44,174,11,tint);
      label("DIMENSION    /    "+rounded(d)+" av 100",24,51,9,color,"bold");
      gauge(d,103,49.5,82);
      items.slice(half*3,half*3+3).forEach((b,i)=>{
        const bar=b.bars![0],top=60+i*72;
        box(18,top,174,69);
        label(b.title,24,top+11,18,ink,"serif","left",110);
        gauge(bar,137,top+9,32);
        label(rounded(bar),186,top+11,16,color,"serif","right");
        const bottom=para(b.body,24,top+21,162,11.3);
        line(24,bottom+1,35,color,.5);
        const end=para(b.note!,24,bottom+7,162,10.5,color);
        if(end>top+70)throw Error("Delområdet ryms inte på sidan");
      });
    }
    // Single open readings share a spread. Keep each diagram, story and action together.
    function reading(b:Block,top:number,h:number,n:number,i:number){
      const metric=b.bars?.[0], duo=b.bars?.length===2;
      const [color,tint]=metric?hue(metric):[jade,pale];
      const isGift=i===2;
      box(18,top,174,h,isGift?tint:white,4);
      const ix=top+11;
      let y=ix;
      if(duo){
        label(b.title,26,y,17,ink,"serif","left",b.open?116:156);
        if(b.open)label("ÖPPEN FRÅGA",184,y,8,muted,"bold","right");
        pair(b.bars!,y+7);
        y+=26;
      }else{
        dot(30,y-1.6,5,color);label(String(n+1),30,y-.4,10,white,"bold","center");
        label(b.title,40,y,18,ink,"serif","left",142);
        y+=10;
        if(metric){
          label((isGift?metric.name:"Skalpoäng")+"   /   "+rounded(metric)+" av 100",26,y,10,color,"bold");
          gauge(metric,126,y-1,57);y+=10;
        }
      }
      const mainSize=duo?(h>=90?12.5:10.7):(h>=90?13:12);
      const end=para(b.body,26,y,158,mainSize);
      if(b.note){
        const noteTop=Math.max(end+2,top+Math.min(h,duo&&h>=90?88:h)-(measure(b.note,158,10.5).length-1)*5.12-7);
        if(i===7&&h>86){
          label("Mina anteckningar",26,end+6,10,muted,"italic");
          for(let offset=end+16;offset<noteTop-6;offset+=9)line(26,offset,184);
        }else if(h>75&&noteTop-end>9)line(26,noteTop-6,184);
        const foot=para(b.note,26,noteTop,158,10.5,color);
        if(foot>top+h+3.5)throw Error("Texten ryms inte i avsnitt "+i);
      }
    }
    for(let i=2;i<9;i++){
      const s=sections[i];
      header(letters[i]+"   /   "+s.title);start(i);
      chapter(i);
      if(s.blocks.length===1&&i<8&&sections[i+1].blocks.length===1){
        reading(s.blocks[0],71,74,0,i);
        i++;start(i);chapter(i,158);
        reading(sections[i].blocks[0],196,76,0,i);
      }else{
        const h=s.blocks.length===3?64:s.blocks.length===2?98:80;
        s.blocks.forEach((b,j)=>reading(b,71+(h+5)*j,h,j,i));
        if(s.blocks.length===1){
          label("Tillbaka till din profil",18,172,21,ink,"italic");
          radar(16,177,96);
          bars.forEach((b,j)=>{
            label(b.name,114,200+j*13,11,ink);
            label(rounded(b),184,200+j*13,12,hue(b)[0],"bold","right");
          });
        }
      }
    }
    const parts=report.portrait;
    function length(s:string,size:number){return measure(s,162,size,"serif").length*size*.35278*1.38+5;}
    let size=13.5;
    const total=(a:string[])=>a.reduce((h,s)=>h+length(s,size),0);
    let pivot=parts.length;
    if(total(parts)>211){
      for(;size>=11.5;size-=.25){
        let cost=Infinity;
        for(let i=1;i<parts.length;i++){
          const a=total(parts.slice(0,i)),b=total(parts.slice(i));
          const diff=Math.abs(a-b+15);
          if(a<211&&b<229&&diff<cost){pivot=i;cost=diff;}
        }
        if(cost!==Infinity)break;
      }
    }
    const chunks=[parts.slice(0,pivot),parts.slice(pivot)].filter(q=>q.length);
    for(let index=0;index<chunks.length;index++){
      const list=chunks[index];
      header("J   /   Avslutande kapitel");
      if(!index)start(9);
      label(index?"Din personlighet i sin helhet   /   fortsättning":title,24,39,index?19:29,ink,index?"italic":"serif");
      line(24,46,54,"#B77A39",.7);
      let y=index?56:61;
      const gap=Math.min(4,Math.max(0,((index?221:215)-total(list))/list.length));
      for(let n=0;n<list.length;n++){
        const p=list[n];
        const last=index===chunks.length-1&&n===list.length-1;
        if(last)box(18,y-6,174,length(p,size)+2,pale);
        y=para(p,24,y,162,size,last?jade:ink,"serif")+5+gap;
      }
      if(y<186&&chunks.length===1){
        line(24,194,186);
        label("Att ta med till nästa samtal",24,209,18,jade,"italic");
        para("Vad vill jag själv ha mer plats för när vi ses?",24,221,162,12,ink);
        for(let row=235;row<274;row+=11)line(24,row,186);
      }
      if(y>289)throw Error("Avslutningen ryms inte på sidan");
    }
    starts[10]=doc.getNumberOfPages()+1;
    doc.setPage(2);
    [...sections.map(s=>s.title),title,"Din profil i korthet"].forEach((item,i)=>{
      const y=116+i*12.7;
      label(letters[i]??"•",18,y,13,jade,"italic");
      face(11.5,"sans").setTextColor(ink).textWithLink(item,31,y,{pageNumber:starts[i]});
      label(String(starts[i]),192,y,11.5,ink,"sans","right");line(18,y+4,192);
    });
    label(report.questionVersion+"   /   "+report.scoringVersion+"   /   "+report.reportVersion,18,268,8,muted);
    doc.setPage(doc.getNumberOfPages());doc.addPage();
  }
  background(paper);
  doc.setFillColor(ink).rect(0,0,210,63,"F");
  label(shortTitle,18,21,19,gold,"serif");
  line(18,27,192,"#668F85");
  para(report.summary,18,38,172,14,paper,"serif");
  overview(71);
  const items=takeaways(report);
  for(let i=0;i<2;i++){
    const x=18+89*i;
    box(x,166,85,47,i?"#F4EDDD":white);
    label(items[i].name,x+6,176,15,ink,"serif");
    if(report.traits.length)items[i].items.forEach((text,j)=>{
      dot(x+7.5,184+j*9,1.3,hue(report.traits[j])[0]);
      label(text,x+12,185.5+j*9,10.5,ink,"sans","left",69);
    });
    else para(items[i].items[0],x+6,186,72,11);
  }
  label(items[2].name,18,227,19,jade,"italic");
  let y=237;
  for(let i=0;i<items[2].items.length;i++){
    const s=items[2].items[i];
    label("0"+(i+1),18,y,10,jade,"bold");
    y=para(s,31,y,158,11)+4;
  }
  const pages=doc.getNumberOfPages();
  for(let i=brief?1:2;i<=pages;i++){
    doc.setPage(i);line(18,280,192);
    label(report.sample?"Relationsvarning.se   /   Fiktivt exempel":"Relationsvarning.se   /   Privat rapport",18,287,9,muted);
    label(brief?report.reportVersion:i+"   /   "+pages,192,287,9,muted,"sans","right");
  }
  return doc;
}
