import type { Visual as Data, Vec, Tone } from "./types";
export const GRAPHIC_PALETTES:Record<Tone,{top:string;front:string;side:string;net:string}> = {
 cobalt:{top:"#B9C8FF",front:"#4263EB",side:"#2843AC",net:"#E4EAFF"},
 emerald:{top:"#A7DEC9",front:"#197858",side:"#10513D",net:"#E1F3EA"},
 copper:{top:"#F1C5A3",front:"#AA502E",side:"#73361F",net:"#F7E5D8"},
 teal:{top:"#A8DDE0",front:"#197680",side:"#10505A",net:"#E0F2F3"},
 amethyst:{top:"#D3C0F2",front:"#7751B3",side:"#4E3281",net:"#EEE6FA"},
};
const azimuth=35*Math.PI/180,elevation=28*Math.PI/180;
const project=([x,y,z]:Vec)=>[100*(Math.cos(azimuth)*x-Math.sin(azimuth)*y),100*(Math.sin(elevation)*(Math.sin(azimuth)*x+Math.cos(azimuth)*y)-Math.cos(elevation)*z)].map(v=>Math.round(v*1000)/1000);
const depth=([x,y,z]:Vec)=>Math.cos(elevation)*(Math.sin(azimuth)*x+Math.cos(azimuth)*y)+Math.sin(elevation)*z;
export function BlockGraphic({cubes,tone="cobalt"}:{cubes:Vec[];tone?:Tone}) {
 const colors=GRAPHIC_PALETTES[tone];
 const points=cubes.flatMap(([x,y,z])=>[[x,y,z],[x+1,y,z],[x,y+1,z],[x+1,y+1,z],[x+1,y+1,z+1],[x,y,z+1],[x+1,y,z+1],[x,y+1,z+1]].map(p=>project(p as Vec)));
 const minX=Math.min(...points.map(p=>p[0])),maxX=Math.max(...points.map(p=>p[0])),minY=Math.min(...points.map(p=>p[1])),maxY=Math.max(...points.map(p=>p[1]));
 const size=Math.max(maxX-minX,maxY-minY)+50,cx=(minX+maxX)/2,cy=(minY+maxY)/2;
 const occupied=new Set(cubes.map(p=>p.join()));
 return <svg viewBox={`${cx-size/2} ${cy-size/2} ${size} ${size}`} aria-hidden="true">{[...cubes].sort((a,b)=>depth(a)-depth(b)).flatMap(([x,y,z],i)=>{
  const faces=[{neighbor:[x,y,z+1],fill:colors.top,p:[[x,y,z+1],[x+1,y,z+1],[x+1,y+1,z+1],[x,y+1,z+1]]},{neighbor:[x,y+1,z],fill:colors.front,p:[[x,y+1,z],[x+1,y+1,z],[x+1,y+1,z+1],[x,y+1,z+1]]},{neighbor:[x+1,y,z],fill:colors.side,p:[[x+1,y,z],[x+1,y+1,z],[x+1,y+1,z+1],[x+1,y,z+1]]}];
  return faces.filter(f=>!occupied.has(f.neighbor.join())).map((f,j)=><polygon key={`${i}-${j}`} data-cube={`${x},${y},${z}`} points={f.p.map(p=>project(p as Vec).join(",")).join(" ")} fill={f.fill} stroke="#191C24" strokeWidth="2.5" strokeLinejoin="round"/>);
 })}</svg>;
}
export default function Visual({data,tone="cobalt"}:{data:Data;tone?:Tone}) {
 const colors=GRAPHIC_PALETTES[tone];
 if(data.kind==="text")return <span>{data.text}</span>;
 if(data.kind==="blocks")return <BlockGraphic cubes={data.cubes} tone={tone}/>;
 if(data.kind==="bits")return <svg viewBox="0 0 100 100" aria-hidden="true">{Array.from({length:9},(_,i)=><rect key={i} x={12+(i%3)*27} y={12+Math.floor(i/3)*27} width="22" height="22" rx="3" stroke={data.bits&(1<<i)?colors.side:"#D4D8E3"} fill={data.bits&(1<<i)?colors.front:"none"}/>)}</svg>;
 if(data.kind==="net") {const maxX=Math.max(...data.cells.map(c=>c[0])),maxY=Math.max(...data.cells.map(c=>c[1]));return <svg viewBox={`-5 -5 ${(maxX+1)*45+10} ${(maxY+1)*45+10}`} aria-hidden="true">{data.cells.map(([x,y,label])=><g key={label}><rect x={x*45} y={y*45} width="45" height="45" fill={colors.net} stroke="#191C24"/><text x={x*45+22.5} y={y*45+29} textAnchor="middle" fill="#191C24" fontSize="18">{label}</text></g>)}</svg>;}
 return <svg viewBox="0 0 160 160" aria-hidden="true"><polygon points="80,12 145,48 80,84 15,48" fill={colors.top} stroke="#191C24"/><polygon points="15,48 80,84 80,151 15,115" fill={colors.front} stroke="#191C24"/><polygon points="80,84 145,48 145,115 80,151" fill={colors.side} stroke="#191C24"/><text x="80" y="54" textAnchor="middle" fill="#191C24" fontSize="24">{data.faces[0]}</text><text x="47" y="105" textAnchor="middle" fill="white" fontSize="24">{data.faces[1]}</text><text x="112" y="105" textAnchor="middle" fill="white" fontSize="24">{data.faces[2]}</text></svg>;
}
