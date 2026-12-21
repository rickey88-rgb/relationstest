import type { Vec } from "./types";
const permutations = [[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
export const rotations = permutations.flatMap(p => [-1,1].flatMap(a => [-1,1].flatMap(b => [-1,1].filter(c => {
  const inversions = p.reduce((n,x,i) => n + p.slice(i+1).filter(y => x>y).length,0);
  return (inversions % 2 ? -1 : 1)*a*b*c === 1;
}).map(c => ({ p, signs: [a,b,c] })))));
export function rotate(cubes: Vec[], rotation: number): Vec[] { const r = rotations[rotation]; return cubes.map(v => r.p.map((p,i) => v[p]*r.signs[i]) as Vec); }
export function normalized(cubes: Vec[]) { const min = [0,1,2].map(i => Math.min(...cubes.map(v => v[i]))); return cubes.map(v => v.map((x,i) => x-min[i]).join(",")).sort().join(";"); }
export function canonical(cubes: Vec[]) { return rotations.map((_,i) => normalized(rotate(cubes,i))).sort()[0]; }
export const equivalent = (a: Vec[], b: Vec[]) => canonical(a) === canonical(b);
export function rotateBits(bits: number) { let result=0; for(let r=0;r<3;r++)for(let c=0;c<3;c++)if(bits & (1<<(r*3+c)))result|=1<<(c*3+2-r); return result; }
export function mirrorBits(bits: number) { let result=0; for(let r=0;r<3;r++)for(let c=0;c<3;c++)if(bits & (1<<(r*3+c)))result|=1<<(r*3+2-c); return result; }
const neg = (v: Vec) => v.map(n=>-n) as Vec;
export function foldNet(cells: [number,number,string][]) {
  const result = new Map<string,{n:Vec;u:Vec;v:Vec}>();
  result.set(cells[0][2],{n:[0,0,1],u:[1,0,0],v:[0,1,0]});
  for(let pass=0;pass<6;pass++)for(const [x,y,label] of cells){const f=result.get(label);if(!f)continue;
    for(const [xx,yy,ll] of cells){if(result.has(ll))continue;
      if(xx===x+1&&yy===y)result.set(ll,{n:f.u,u:neg(f.n),v:f.v});
      if(xx===x-1&&yy===y)result.set(ll,{n:neg(f.u),u:f.n,v:f.v});
      if(xx===x&&yy===y+1)result.set(ll,{n:f.v,u:f.u,v:neg(f.n)});
      if(xx===x&&yy===y-1)result.set(ll,{n:neg(f.v),u:f.u,v:f.n});
    }
  }
  if(result.size!==6||new Set([...result.values()].map(f=>f.n.join())).size!==6)throw Error("Invalid cube net");
  return result;
}
// Rendered face order is +z, +y, +x. Rotations preserve handedness.
export function validFaces(cells:[number,number,string][], faces:string[]) {
  const net=foldNet(cells), targets=[[0,0,1],[0,1,0],[1,0,0]];
  return rotations.some((_,i)=>faces.every((label,k)=>rotate([net.get(label)!.n],i)[0].every((v,j)=>v===targets[k][j])));
}
