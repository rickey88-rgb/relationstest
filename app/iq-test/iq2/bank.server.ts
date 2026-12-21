import "server-only";
import { VERSION, type Area, type BankItem, type Vec, type Visual } from "./types";
import { canonical, equivalent, mirrorBits, rotate, rotateBits, validFaces } from "./geometry";
const levels = [1,2,2,3,3,4,4,5];
const text = (value:string|number):Visual => ({kind:"text",text:String(value)});
const bits = (value:number):Visual => ({kind:"bits",bits:value});
function item(area:Area, n:number, type:string, prompt:string, options:Visual[], correct:number|number[], explanation:string, extra:Partial<BankItem>={}):BankItem {
  return {id:`${area}-${n}`,version:VERSION.questions,area,type,difficulty:levels[n-1],prompt,options,correct,explanation,weight:1,calibration:null,audit:"Constructed; mathematical checks in iq2.test.cjs. Human calibration pending.",...extra};
}
function matrix(n:number,type:string, rows:number[][], answer:number, distractors:number[], explanation:string, columns=3) {
  const position=[2,4,1,5,0,3,1,4][n-1], choices=[...distractors];choices.splice(position,0,answer);
  return item("abstract",n,type,columns===8?"Vilken figur fortsätter sekvensen?":"Vilken figur saknas?",choices.map(bits),position,explanation,{cells:[...rows.flat().map(bits),null],columns:columns===8?4:columns});
}
const abstract:BankItem[] = [
 matrix(1,"matrix",[[1,3,7],[8,24,56],[64,192]],448,[384,320,256,511,273],"Varje rad fyller sin egen vågräta rad från vänster, en ruta i taget."),
 matrix(2,"matrix",[[1,2,4],[8,16,32],[64,128]],256,[1,64,128,384,16],"Markeringen flyttas en kolumn åt höger och en rad nedåt mellan raderna."),
 matrix(3,"matrix",[[1,4,5],[64,256,320],[8,32]],40,[48,24,56,16,136],"Den tredje figuren innehåller de två första figurernas markeringar (OR)."),
 matrix(4,"transformation",[[3,rotateBits(3),rotateBits(rotateBits(3))],[25,rotateBits(25),rotateBits(rotateBits(25))],[71,rotateBits(71)]],rotateBits(rotateBits(71)),[71,rotateBits(71),mirrorBits(71),455,273],"Varje steg åt höger roterar figuren 90 grader medurs."),
 matrix(5,"transformation",[[11,mirrorBits(11),rotateBits(mirrorBits(11))],[89,mirrorBits(89),rotateBits(mirrorBits(89))],[203,mirrorBits(203)]],rotateBits(mirrorBits(203)),[203,mirrorBits(203),rotateBits(203),325,511],"Först speglas figuren vänster–höger, sedan roteras spegelbilden 90 grader medurs."),
 matrix(6,"sequence",[[3,rotateBits(3)^16,rotateBits(rotateBits(3)),rotateBits(rotateBits(rotateBits(3)))^16,3,rotateBits(3)^16,rotateBits(rotateBits(3))]],rotateBits(rotateBits(rotateBits(3)))^16,[3,rotateBits(3),rotateBits(rotateBits(3)),rotateBits(rotateBits(rotateBits(3))),511],"Kantmarkeringarna roterar 90 grader medurs. Mittrutan växlar mellan tom och fylld.",8),
 matrix(7,"overlay",[[27,54,27^54],[147,210,147^210],[325,390]],325^390,[325|390,325&390,325,390,511],"Markeringar som förekommer i exakt en av de två första figurerna finns kvar (XOR)."),
 matrix(8,"multiple-rules",[[11,86,rotateBits(11)^86],[163,284,rotateBits(163)^284],[291,174]],rotateBits(291)^174,[291^174,rotateBits(291)|174,rotateBits(291)&174,mirrorBits(291)^174,rotateBits(291^174)],"Rotera första figuren 90 grader medurs och kombinera sedan med den andra genom XOR: gemensamma markeringar försvinner."),
];
function alternatives(source:Vec[], correctShape:Vec[], position:number):Visual[] {
  const found:Vec[][]=[]; const keys=new Set([canonical(correctShape)]);
  // Fixed, deterministic distractors: move one end cube, preserving count and connectivity.
  const base=source.slice(0,-1);
  for(const p of base)for(const d of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]) {
    const q=p.map((v,i)=>v+d[i]) as Vec;if(base.some(v=>v.every((x,i)=>x===q[i])))continue;
    const candidate=[...base,q], key=canonical(candidate);
    if(keys.has(key))continue;keys.add(key);found.push(rotate(candidate,(found.length*5+2)%24));
    if(found.length===5)break;
  }
  const choices=found.slice(0,5);if(choices.length!==5)throw Error("Insufficient spatial alternatives");
  choices.splice(position,0,correctShape);return choices.map(cubes=>({kind:"blocks",cubes}));
}
const shapes:Vec[][]=[
 [[0,0,0],[1,0,0],[2,0,0],[2,1,0],[2,1,1]],
 [[0,0,0],[1,0,0],[2,0,0],[2,1,0],[2,2,0],[2,2,1]],
 [[0,0,0],[1,0,0],[2,0,0],[2,1,0],[2,1,1],[2,1,2],[3,1,2]],
 [[0,0,0],[1,0,0],[2,0,0],[2,1,0],[2,1,1],[2,1,2],[3,1,2],[3,2,2]],
];
function spatialRotation(n:number,shape:Vec[],rotation:number,position:number,type="rotation",mirror=false) {
 const target=rotate(mirror?shape.map(([x,y,z])=>[-x,y,z]):shape,rotation);
 return item("spatial",n,type,mirror?"Vilket objekt är en spegelbild av originalet, som sedan har vridits?":"Vilket objekt är identiskt med originalet, men har vridits?",alternatives(shape,target,position),position,mirror?"Spegla x-koordinaten och tillåt därefter endast rotationer. Original och spegelbild är inte rotationsekvivalenta.":"Objektet kan föras till originalet med en rotation utan spegling. Alla alternativ innehåller lika många kuber.",{stimulus:{kind:"blocks",cubes:shape}});
}
const net1:[number,number,string][]=[[1,0,"A"],[0,1,"B"],[1,1,"C"],[2,1,"D"],[1,2,"E"],[1,3,"F"]];
const net2:[number,number,string][]=[[0,0,"A"],[0,1,"B"],[1,1,"C"],[2,1,"D"],[3,1,"E"],[2,2,"F"]];
function netQuestion(n:number,cells:[number,number,string][],position:number) {
 const triples:string[][]=[];for(const a of "ABCDEF")for(const b of "ABCDEF")for(const c of "ABCDEF")if(new Set([a,b,c]).size===3)triples.push([a,b,c]);
 const correct=triples.find(v=>validFaces(cells,v))!;
 const wrong=triples.filter(v=>!validFaces(cells,v)).filter((_,i)=>i%7===0).slice(0,5);wrong.splice(position,0,correct);
 return item("spatial",n,"folding","Vilken kub kan vikas av nätet? Bokstäverna identifierar sidorna; deras vridning saknar betydelse.",wrong.map(faces=>({kind:"cube",faces})),position,"Varje sida har vikts 90 grader längs nätets kanter. Endast ett hörn har både rätt grannskap och rätt inbördes orientering.",{stimulus:{kind:"net",cells}});
}
const spatial:BankItem[]=[
 spatialRotation(1,shapes[0],13,4), netQuestion(2,net1,1), spatialRotation(3,shapes[1],20,3),
 item("spatial",4,"formation","Hur många enhetskuber består formationen av? Ingen extra kub är helt dold.",[8,10,7,9,11,12].map(text),3,"Tre kuber i första armen, två till i andra, två uppåt och två i sista armen: nio kuber.",{stimulus:{kind:"blocks",cubes:rotate([...shapes[3],[3,3,2]],2)}}),
 netQuestion(5,net2,5),spatialRotation(6,shapes[2],9,0),spatialRotation(7,shapes[3],17,2,"perspective"),spatialRotation(8,shapes[3],11,4,"spatial-transformation",true),
];
function verbalOrNumeric(area:Area,n:number,type:string,prompt:string,options:(string|number)[],correct:number,explanation:string,extra:Partial<BankItem>={}){return item(area,n,type,prompt,options.map(text),correct,explanation,extra);}
const numeric:BankItem[]=[
 verbalOrNumeric("numeric",1,"sequence","Vilket tal kommer härnäst? 4, 7, 10, 13, …",[15,16,17,19],1,"Samma differens +3 ger 16."),
 verbalOrNumeric("numeric",2,"sequence","Skillnaderna ökar med samma tal varje gång. Vad saknas? 2, 5, 10, 17, 26, …",[35,36,37,39],2,"Skillnaderna är 3, 5, 7, 9 och sedan 11. 26 + 11 = 37."),
 verbalOrNumeric("numeric",3,"numeric-matrix","Samma samband gäller i varje rad. Vilket tal saknas?",[21,18,24,27],0,"Tredje talet är produkten av de två första, plus det första: 3 × 6 + 3 = 21.",{cells:[2,4,10,5,3,20,3,6].map(text).concat([null as unknown as Visual]),columns:3}),
 verbalOrNumeric("numeric",4,"equation","Samma symbol har samma värde: ○ + △ = 13, ○ − △ = 5. Vad är ○ × △?",[26,45,32,36],3,"Addition av ekvationerna ger 2○ = 18, alltså ○ = 9 och △ = 4. Produkten är 36."),
 verbalOrNumeric("numeric",5,"numeric-matrix","Samma regel gäller i varje rad. Vilket tal saknas?",[44,54,50,48],2,"Tredje talet är första talets kvadrat plus det andra talets kvadrat: 7² + 1² = 50.",{cells:[3,4,25,5,2,29,7,1].map(text).concat([null as unknown as Visual]),columns:3}),
 verbalOrNumeric("numeric",6,"equation","○ + △ = 11, △ + □ = 13 och □ + ○ = 16. Vad är ○ × □ − △?",[59,45,41,54],0,"Summan ger ○ + △ + □ = 20. Då är ○ = 7, △ = 4, □ = 9. 7 × 9 − 4 = 59.",{options:[59,45,41,54].map(text)}),
 verbalOrNumeric("numeric",7,"relation","Maskinen följer f(x + y) = f(x) + f(y) + 2xy för positiva heltal. f(1) = 3. Vad är f(6)?",[36,42,54,48],3,"f(2)=8; varje steg från n till n+1 adderar 3+2n. Följden är 3,8,15,24,35,48; f(n)=n²+2n."),
 verbalOrNumeric("numeric",8,"combined-rule","Ett talpar (a, b) ersätts i varje steg av (a + b, a − b). Från (3, 1) görs sex steg. Vad blir produkten av talen i det sista paret?",[96,192,384,64],1,"Två steg ger (2a,2b). Sex steg ger (8a,8b)=(24,8), vars produkt är 192."),
];
const sequences=[[0,4,2,7],[6,1,4,8,2],[7,2,9,4,1],[8,3,0,5,7,1,6],[3,8,1,6,9,2,7],[4,9,2,7,1],[0,3,5,10,12,14],[6,1,9,3,8,2,5,4]];
const modes=["visual","visual","digits","visual","digits","reverse","positions","reverse"] as const;
const memory:BankItem[]=sequences.map((sequence,i)=>item("memory",i+1,modes[i],modes[i]==="reverse"?"Återge siffrorna i omvänd ordning.":modes[i]==="positions"?"Markera de sex positionerna du såg.":modes[i]==="visual"?"Tryck på rutorna i samma ordning.":"Återge siffrorna i samma ordning.",[],modes[i]==="reverse"?[...sequence].reverse():sequence,"Exakt återgivning krävs. Avbruten exponering redovisas separat.",{sequence,memory:{mode:modes[i],count:sequence.length,on:modes[i]==="positions"?3000:modes[i]==="visual"?600:800,gap:modes[i]==="positions"?0:modes[i]==="visual"?250:200,grid:modes[i]==="positions"?4:3}}));
const verbal:BankItem[]=[
 verbalOrNumeric("verbal",1,"analogy","Fågel förhåller sig till bo som bi förhåller sig till …",["honung","kupa","vinge","blomma"],1,"Bo och kupa är boplatser för respektive djur."),
 verbalOrNumeric("verbal",2,"analogy","Termometer förhåller sig till temperatur som våg förhåller sig till …",["volym","höjd","rörelse","vikt"],3,"Instrumentet mäter storheten: en våg mäter vikt i vardagligt språk."),
 verbalOrNumeric("verbal",3,"category","Vilket ord hör till en annan kategori?",["viskning","fråga","påstående","löfte"],0,"Löfte, fråga och påstående beskriver yttrandets funktion. Viskning beskriver hur det framförs."),
 verbalOrNumeric("verbal",4,"concept","Vilket par har samma relation som fordon – cykel?",["hjul – cykel","cykel – pedaler","verktyg – hammare","cyklist – väg"],2,"Överordnad kategori följd av ett exempel ur kategorin."),
 verbalOrNumeric("verbal",5,"analogy","Premiss förhåller sig till slutsats som råvara förhåller sig till …",["produkt","verkstad","leverantör","förpackning"],0,"Ett underlag bearbetas till ett resultat."),
 verbalOrNumeric("verbal",6,"concept","Vilket par beskriver en nödvändig förutsättning för något, utan att förutsättningen ensam garanterar detta?",["vinst – deltagande","tre sidor – triangel","regn – blöt mark","fyra lika långa sidor – kvadrat"],3,"Fyra lika långa sidor krävs för en kvadrat, men en romb kan sakna räta vinklar. Tre sidor definierar triangel; övriga par har fel riktning eller är inte nödvändiga."),
 verbalOrNumeric("verbal",7,"semantic","”Inte alla förslag saknar stöd.” Vilken formulering betyder samma sak?",["Alla förslag har stöd.","Inget förslag har stöd.","Minst ett förslag har stöd.","De flesta förslag saknar stöd."],2,"Negationen av att alla saknar stöd innebär att det finns minst ett som har stöd."),
 verbalOrNumeric("verbal",8,"semantic","”Endast den som har granskat båda versionerna kan bedöma om ändringen är en förbättring.” Vilken omformulering bevarar påståendets innebörd?",["Alla som granskat båda kan bedöma förbättringen.","Den som kan bedöma förbättringen har granskat båda versionerna.","Den som granskat en version kan bedöma förbättringen.","Ingen kan bedöma förbättringen ens efter granskning."],1,"Granskning är ett nödvändigt villkor för bedömning, inte ett tillräckligt villkor."),
];
export function permutations<T>(values:T[]):T[][]{return values.length?values.flatMap((v,i)=>permutations(values.filter((_,j)=>i!==j)).map(p=>[v,...p])):[[]];}
export const finalSolutions = permutations(["A","B","C","D","E","F"]).filter(p=>{const at=(s:string)=>p.indexOf(s);return at("A")<at("D")&&at("D")<at("F")&&at("C")===at("B")+2&&Math.abs(at("E")-at("D"))===1&&at("E")>at("B")&&at("A")!==0;});
const logic:BankItem[]=[
 verbalOrNumeric("logic",1,"deduction","Alla som bor i huset har en nyckel. Liv bor i huset. Vad måste stämma?",["Liv har en nyckel.","Alla med nyckel bor i huset.","Liv äger huset.","Ingen annan har nyckel."],0,"Modus ponens: medlemskap i gruppen medför egenskapen."),
 verbalOrNumeric("logic",2,"deduction","Inga röda brickor är runda. Alla brickor i lådan är röda. Vad måste stämma?",["Alla runda brickor är blå.","Lådan är full.","Ingen bricka i lådan är rund.","Alla röda brickor ligger i lådan."],2,"Mängden i lådan är en delmängd av röda brickor, som är disjunkt från runda."),
 verbalOrNumeric("logic",3,"conditional","Om sensorn aktiveras tänds lampan. Lampan är släckt. Vad måste stämma?",["Sensorn är trasig.","Sensorn har inte aktiverats.","Lampan kan aldrig lysa.","Sensorn har aktiverats."],1,"Kontraposition: om P medför Q, medför inte Q att inte P."),
 verbalOrNumeric("logic",4,"order","A står före C. B står direkt efter A. D står före A. Alla fyra står i en rad. Vem står på plats tre?",["A","C","D","B"],3,"Enda möjliga ordningen är D, A, B, C."),
 verbalOrNumeric("logic",5,"conditional","Exakt en av A och B är på. Om A är på är C på. Om C är på är B av. Vilket påstående måste stämma?",["A är på.","A och C har samma tillstånd.","B är på.","B och C har samma tillstånd."],1,"Endast (A på, B av, C på) och (A av, B på, C av) är tillåtna. A och C har därför alltid samma tillstånd."),
 verbalOrNumeric("logic",6,"relations","Fem personer A–E sitter i en rad. C sitter i mitten. A sitter till vänster om B. D sitter direkt till höger om B. E sitter inte ytterst. Vem sitter längst till höger?",["E","B","A","D"],3,"C är på plats 3. Paret B,D kan bara vara på plats 4,5; 1,2 lämnar inget utrymme för A före B. Då sitter A,E på 1,2."),
 verbalOrNumeric("logic",7,"combined-logic","Exakt två av fyra påståenden är sanna. A säger: B är sant. B säger: C är falskt. C säger: A och D har olika sanningsvärden. D säger: A är falskt. Vilka är sanna?",["C och D","A och D","B och C","A och B"],0,"A=B och D=inte A. C=inte B. Enda konsistenta tillståndet med två sanna är A=B=falskt, C=D=sant."),
 verbalOrNumeric("logic",8,"constraint-problem","Sex moduler A–F ska ordnas. A före D före F. C exakt två platser efter B. E intill D och efter B. A får inte vara först. Vilken modul måste vara sist?",["E","B","F","D"],2,"Alla 720 ordningar kontrolleras. De enda giltiga ordningarna är BACDEF och BACEDF. Båda har F sist."),
];
export const bank:BankItem[]=[...abstract,...spatial,...numeric,...memory,...verbal,...logic];
export function publicQuestion(q:BankItem) { const {correct,explanation,weight,calibration,sequence,audit,...safe}=q; void correct;void explanation;void weight;void calibration;void sequence;void audit; return safe; }
export function auditSpatial() { return spatial.filter(q=>q.type!=="folding"&&q.type!=="formation").every(q=>q.options.filter(o=>o.kind==="blocks"&&q.options[q.correct as number].kind==="blocks"&&equivalent(o.cubes,(q.options[q.correct as number] as {cubes:Vec[]}).cubes)).length===1); }
