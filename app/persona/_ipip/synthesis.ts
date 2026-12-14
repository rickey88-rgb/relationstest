import type { Facet } from "./bank";
import type { Profile } from "./score";
import { direction } from "./pairs";
import { readings } from "./interpretations";

type Axis = Exclude<Facet,"O6">;
const observation=(p:Profile,c:Axis)=>readings[c][direction(p.facets[c].scale)>0?3:1].split(". ")[0]+".";
export function synthesis(p:Profile,ranked:Axis[],flat:boolean) {
  const sign=(c:Axis)=>direction(p.facets[c].scale);
  const moment=(a:Axis,b:Axis,hh:string,hl:string,lh:string,ll:string,open:string)=>{
    const x=sign(a),y=sign(b);
    if(!x || !y) return (x?observation(p,a)+" ":y?observation(p,b)+" ":"")+open;
    return x>0?(y>0?hh:hl):(y>0?lh:ll);
  };
  if(!ranked.length) {
    const start=flat?"Du har valt mittalternativet vid alla 120 påståenden. Det förklarar varför kartan är helt jämn.":"Dina svar samlas kring mitten. Ingen enskild sida av personligheten får tillräckligt tydligt stöd för att vi ska välja ut den som särskilt utmärkande.";
    return {summary:start,paragraphs:[
      start+" Det vore lätt att kalla dig flexibel eller jämn i humöret utifrån kartans form. För att veta det skulle vi behöva se vad du faktiskt gör i flera olika situationer.",
      "Börja i stället med ett beslut du nyligen var med om. Vad ville du själv innan du fick höra vad de andra tänkte? Vad sa du högt? Skillnaden mellan de två svaren kan berätta något om vad som händer när dina egna önskemål möter någon annans.",
      "Gå tillbaka till samma beslut en vecka senare. Vilken del av arbetet tog du självmant på dig, vad slutförde du och när behövde du någon annans hjälp? Där kan du hitta en konkret styrka att använda igen. Om du märker att du gång på gång får för lite tid till något viktigt har du också en bra utgångspunkt för en förändring."
    ]};
  }
  const main=ranked[0];
  const other=ranked.find(c=>c[0]!==main[0]);
  const opening=observation(p,main)+(other?" "+observation(p,other):"");
  // A three-way observation brings the ending back to the reader's starting point.
  const links=[
    [sign("E5")>0&&sign("C6")<0&&sign("E3")>0,"E5",
      "Du drivs av spänningen i att pröva, tar gärna täten och går snabbt från förslag till beslut.",
      "Det här ger dig en särskild roll när andra vill göra något nytt men tvekar inför första steget. Du kan få ett försök att bli av medan alla fortfarande är intresserade. Det är också här du själv har mest att vinna på att skilja mellan två sorters ja. Ett ja till att pröva kan du ge direkt. Ett ja till att fortsätta kan få vänta tills ni sett vad det faktiskt kostar."],
    [sign("O5")>0&&sign("C5")>0&&sign("E2")<0,"O5",
      "Du vill förstå hur saker hänger ihop, följer gärna en plan och trivs när få personer är inblandade.",
      "Det du kan göra särskilt väl i ett litet sammanhang är att hålla liv i en svår fråga över tid. Du har både intresset för resonemanget och vanan att återvända till det du påbörjat. En risk är att den som kommer in sent i arbetet bara får se din slutsats. Visa gärna ett vägval som fick dig att tänka om. Det ger nästa person en chans att bidra på samma nivå."],
    [sign("A6")>0&&sign("E2")>0&&sign("N6")>0,"A6",
      "Du uppskattar stora sällskap och fångar lätt upp andras bekymmer. När många behöver dig samtidigt kan överblicken gå förlorad.",
      "Det finns alltså en viktig skillnad mellan att ha många människor omkring dig och att känna ansvar för många människors bekymmer på samma gång. Du kan längta efter en kväll med vänner och ändå gå hem trött av allt du fått höra. När du och vännen talat om vad som skulle hjälpa går det också att komma överens om vem mer vännen vill vända sig till."],
    [sign("O4")>0&&sign("C2")>0&&sign("C6")>0,"O4",
      "Du söker omväxling och skapar gärna ordning kring det du vill pröva. Även när idén är ny vill du hinna tänka igenom följderna.",
      "Om man följer en idé från första tanke till genomförande hos dig får ordningen en tydlig funktion. Du kan ge något nytt en chans genom att hålla andra delar av vardagen stabila. Där ligger också en fråga värd att pröva. Hur mycket behöver du verkligen ha på plats innan du kan göra ett försök? Någon annan kan ha nytta av att se en ofärdig version medan du fortfarande överväger alternativen."],
    [sign("O4")<0&&sign("C2")<0&&sign("C6")<0,"O4",
      "Du föredrar välbekanta arbetssätt och kommer snabbt till beslut. Att allt ligger på sin plats har mindre betydelse.",
      "Det välbekanta fyller en särskild funktion här. När du känner till arbetsgången kan du röra dig snabbt även om ingen har sorterat materialet eller skrivit ned stegen. För den som försöker lära sig av dig kan det se ut som att du improviserar. Prova att visa en annan person hur du gör. Lägg märke till vilken kunskap du tar för given när personen behöver stanna och fråga."],
  ] as const;
  const link=links.find(([match])=>match);
  const summary=link?.[2]??opening;
  const strong=(...axes:Axis[])=>axes.some(c=>sign(c));
  const lead={
    O:"Det märks redan när en möjlighet dyker upp. Vad behöver du veta för att det ska kännas värt att lägga en ledig kväll på något du inte gjort förut?",
    C:"En bra plats att se det mönstret är ögonblicket då någon ber dig ta ansvar för något. Innan du svarar får du anledning att föreställa dig hur uppgiften skulle passa in i din vardag.",
    A:"Det blir särskilt intressant när någon du tycker om vill ha din tid. Du har då två saker att ta ställning till samtidigt. Vad behöver den andra och vad vill du själv vara med om?",
    E:"Det mönstret går att följa genom ett helt möte, från vilka du söker dig till i början till hur du vill tillbringa tiden efteråt. Redan valet av sammanhang kan påverka vad andra får se av dig.",
    N:"Ett sätt att förstå det mönstret är att följa en viktig fråga över tid. Det som tar mest kraft medan du väntar på besked kan vara något helt annat än det som kräver din uppmärksamhet när beskedet väl kommer."
  }[main[0] as keyof Profile["dimensions"]];
  const bridges:Record<string,[string,string]>={
    E5:["En ny möjlighet väcker två frågor hos dig nästan på samma gång. Hur skulle det kännas att prova? Och hur snart kan vi börja? Följ det ögonblicket genom en vanlig dag så blir det tydligare både vad du får att hända och vad som behöver lite mer tid.",
        "Pröva det nästa gång du sätter fart på en gemensam idé. Bestäm redan från början när ni ska stanna upp. Låt den som haft mest att invända börja då. Det ger dig en andra chans att påverka riktningen med hjälp av det ni lärt er."],
    O5:["Det finns uppgifter som du kan vilja fortsätta med långt efter att andra är nöjda. Ibland är det en princip du vill förstå. Ibland handlar det om att få en detalj att fungera i praktiken. Det intressanta är vad som händer när de båda drivkrafterna får mötas.",
        "Välj en fråga som du hittills har arbetat med på egen hand. Bjud in någon du gärna tänker tillsammans med och visa en del som ännu är olöst. Vad fick du syn på tidigare än du hade gjort om du väntat tills allt var klart?"],
    A6:["Bland människor får du tillgång till mycket av det du uppskattar. Där märker du också snabbt när någon behöver dig. En och samma kväll kan därför ge både energi och nya åtaganden. Vad avgör vilket av dem du tar med dig hem?",
        "Nästa gång någon söker ditt stöd, ta en stund för att höra vad personen faktiskt ber om. Säg sedan vad du har utrymme för den dagen. Lägg märke till om det blir lättare att stanna kvar i samtalet när du vet var ditt ansvar slutar."],
    O4:sign("O4")>0?[
        "När du har frihet att förändra något vill du också kunna följa vad som händer med förändringen. Den kombinationen är en bra utgångspunkt för att förstå hur du går från nyfikenhet till ett genomtänkt val, både på egen hand och tillsammans med andra.",
        "Välj en idé som du fortfarande håller på att förbereda. Bestäm vad som måste finnas på plats för ett första försök och låt en person du litar på se det. Lägg märke till vilket av dina frågetecken som först gick att räta ut när du väl började."]:[
        "En vardagsrutin som fungerar är värdefull för dig, också när det ser ganska fritt ut runt omkring. Mycket av det som gör rutinen användbar ligger i det du redan vet om nästa steg. Den erfarenheten påverkar hur du väljer, hur du samarbetar och vad som händer när en dag plötsligt ändrar riktning.",
        "Välj en rutin som du nyligen visat någon annan. Fråga vilket moment som var svårast att följa. Bestäm sedan tillsammans vad ni vill göra lättare att hitta eller komma ihåg. En enda sådan ändring kan göra arbetssättet användbart för fler."]
  };
  const shared=link&&bridges[link[1]];
  const start=shared?.[0]??opening+" "+lead;
  const motive=moment("O4","C2",
    "Tänk dig att du får fria händer att göra om något som har sett likadant ut länge. Du vill gärna prova dig fram, samtidigt som du vill veta var du har dina saker. Att ordna arbetsplatsen först kan ge dig större frihet under själva försöket. Då kan du lägga din uppmärksamhet på vad du vill ändra och låta resten vara bekant.",
    "När du får fria händer är själva möjligheten att göra på ett annat sätt lockande. Materialet får gärna ligga framme medan du provar. Det gör det lätt att följa en ny tanke mitt i arbetet. Frågan som kan bli hängande är vilket av försöken du helst vill bygga vidare på när det är dags att börja igen nästa dag.",
    "En viktig del av arbetsglädjen kan ligga i att få använda något du redan kan. Du vet var saker finns och hur du brukar börja. Det ger dig en konkret grund för att bedöma ett nytt förslag. Om förändringen ska vara värd besväret vill du förmodligen se vad den gör enklare i ett moment som du känner väl.",
    "Det finns en skillnad mellan att känna igen sig i ett arbetssätt och att vilja hålla noggrann ordning omkring sig. Du återvänder gärna till en bekant följd av steg även när sakerna ligger framme. En annan person som vill hjälpa dig genom att plocka undan kan därför råka flytta just det som påminner dig om var du slutade.",
    "Föreställ dig en uppgift du gärna återkommer till. Vad skulle du sakna mest om någon annan bestämde hur du skulle göra den? Svaret kan visa om det är friheten att välja metod eller tryggheten i ett välkänt arbetssätt som betyder mest just där.");
  const effort=moment("C4","C5",
    "När du väl har valt uppgift knyter du ihop två saker som ofta behövs på olika dagar. Du vill se ett gott resultat och du fortsätter också när arbetet är enformigt. Den förmågan gör störst nytta där en extra genomgång verkligen märks för någon. Vem kan berätta vilken del som är värd den där sista timmen?",
    "När du tar på dig en uppgift kan avståndet mellan din ambition och den första arbetsstunden bli stort. Du kan veta precis hur ett färdigt arbete borde se ut och ändå skjuta upp starten. Låt det första försöket få en egen uppgift, till exempel att visa vilken information du saknar. Då har det ett värde redan innan det är bra.",
    "Du har lätt att börja på det du bestämt dig för och kan avsluta när insatsen räcker. Det är användbart när någon behöver ett besked för att själv komma vidare. Innan du släpper uppgiften kan du vinna på att höra vad mottagaren ska göra med resultatet. Då blir det tydligare var en extra genomgång lönar sig.",
    "En uppgift får gärna ha ett tydligt slut för att kännas värd insatsen. Om det dessutom tar emot att börja kan en allmänt formulerad ambition bli liggande länge. Att någon väntar på en bestämd sak vid en bestämd tid gör det lättare att välja ett första steg som faktiskt för arbetet närmare målet.",
    "Lägg märke till vilken del av arbetet du gärna återvänder till utan att någon påminner dig. Den säger ofta mer om vad som håller intresset vid liv än vad du tänkte den första dagen. Jämför med det moment du helst lämnar över till någon annan.");
  const choice=moment("E3","C6",
    "När du ska fatta beslut tillsammans med andra blir ditt sätt att pröva en tanke särskilt viktigt. Du kan formulera det första förslaget långt innan du är färdig med din egen bedömning. För den som lyssnar låter det lätt som om du redan valt. Om du säger vilken följd du fortfarande funderar på får de andra en chans att tänka tillsammans med dig medan det ännu finns tid att påverka beslutet.",
    "När beslutet berör flera är vägen kort från att du föreslår en lösning till att du är beredd att genomföra den. Du kan bespara gruppen en lång väntan. Din första tolkning får samtidigt stort inflytande. Den mest värdefulla frågan före ett ja kan vara vad den som ännu inte har talat skulle vilja ändra.",
    "När flera ska enas lyssnar du gärna in andras förslag och ger dig själv tid att tänka. Du kan upptäcka en följd som blir synlig först när du föreställer dig nästa steg. Om gruppen fattar beslut redan under första samtalet riskerar den att gå miste om den tanken. Be om underlaget en dag innan ni ska ses.",
    "När ni ska välja tillsammans lämnar du ofta plats åt den som kommer med ett förslag. Så snart det finns något konkret att ta ställning till kan du bestämma dig fort. Det är då lätt att själva urvalet redan gjorts av någon annan. Vilket förslag hade du velat lägga till om du själv hade fått formulera frågan?",
    "När flera ska enas kan du göra din egen bedömning synlig genom att säga vilken uppgift som skulle få dig att ändra dig. Det låter de andra skilja en idé du prövar från ett beslut du redan fattat. Fundera på när din senaste invändning faktiskt ändrade utfallet.");
  const social=moment("E2","E1",
    "Det sociala tar också form i det som händer mellan besluten. Du trivs med att många är med och får snabbt kontakt med nya människor. Ett samtal i förbifarten kan bli början på en vänskap. För att ta reda på vilka av kontakterna du själv vill fördjupa kan du tänka på vem du söker upp igen när du får välja helt fritt.",
    "Runt omkring dig får det gärna finnas många människor. Hur mycket de får veta om dig avgör du i ett annat tempo. På en middag kan du uppskatta att röra dig mellan flera samtal och ändå vilja vänta tills du har träffat någon ett par gånger innan du berättar vad som verkligen upptar dina tankar.",
    "Den som möter dig på tu man hand kan få en annan bild än den som bara ser vilka inbjudningar du tackar nej till. Du knyter lätt kontakt och vill helst ha få människor omkring dig. En lång promenad med en ny bekantskap kan därför ge mer utrymme för din sociala sida än en hel kväll i ett stort sällskap.",
    "När det gäller närhet passar ett mindre sammanhang dig bäst, särskilt när kontakten är ny. Att få återkomma till samma person flera gånger ger dig tid att själv välja vad du vill dela. För någon som väntar på ett tydligt tecken på intresse kan själva förslaget om en nästa träff betyda mycket.",
    "Tänk på vem du gärna pratar vidare med när ett gemensamt ärende är avklarat. Hur skiljer sig det samtalet från ett där du nyss träffat de andra? Det kan vara lättare att förstå ditt sociala behov genom att se vilka samtal du vill förlänga än genom att räkna hur många människor du träffat.");
  const bond=moment("A3","A1",
    "När någon väl kommer dig nära kan det gå fort från en berättelse om ett problem till att ni har en plan där du gör en del av jobbet. Du litar på att den andra vill väl och ger gärna av din tid. Det som lätt förblir osagt är när din del tar slut. Ni kan båda mena väl och ändå gå därifrån med helt olika förväntningar.",
    "I den närmare kontakten finns en fin skillnad mellan vad du ger och vad du är beredd att anförtro någon annan. Du kan avsätta en eftermiddag för att hjälpa en vän och fortfarande vilja se hur vännen hanterar sin del. En styrka här är möjligheten att vara generös med en konkret insats medan förtroendet får växa genom erfarenhet.",
    "När en vän lägger fram en plan kan ditt förtroende vara större än din lust att själv delta. Du räknar gärna med att vännen klarar sin del och är mer sparsam med din egen tid. Det kan vara värt att säga båda sakerna högt. Då får vännen höra att du tror på idén även den gång du tackar nej.",
    "Innan du går in i ett gemensamt åtagande vill du gärna veta vad du förbinder dig till och vem du kan lita på. Den andra personen kan få svårt att avgöra vilken del du tvekar inför. Säg gärna om du behöver veta mer om upplägget eller om du redan vet att tiden saknas. Det gör nästa samtal enklare för er båda.",
    "När en vän ber dig om en tjänst, tänk på vad du egentligen svarar på. Det kan vara självklart att lyssna och betydligt svårare att avsätta en hel lördag. Att beskriva vad du faktiskt vill göra hjälper er att komma överens utan att behöva tolka varandras tystnad.");
  const friction=moment("N2","A4",
    "En sak som är svår för andra att se är hur snabbt irritationen kan hinna växa innan den hörs. Du undviker att svara hårt även när du är arg. Om samtalet då går vidare som vanligt kan den andra tro att saken är avklarad. Du kan behålla det lugna tonläget och ändå vara mycket tydlig med vad som behöver ändras.",
    "Vid en konflikt kommer både irritationen och viljan att svara tillbaka snabbt. Det du reagerar på blir synligt, men den andra kan börja försvara sitt senaste ordval i stället för att lyssna på vad som blev fel. Återvänd till den första händelsen. Vad hade du velat att personen gjorde just då?",
    "En möjlig blind fläck är hur lite en annan person får veta om ett missnöje som växer långsamt. Du blir sällan arg och är också återhållsam med hårda svar. Ett lugnt samtal kan sluta innan det blivit tydligt vad du behöver få ändrat. Bestäm gärna när ni ska se om det ni kom överens om faktiskt hjälpte.",
    "Det finns tillfällen då ditt svar kan låta betydligt argare än du känner dig. Du har ganska långt till ilska men kan vara beredd att ta strid. Om den andra backar kan det vara svårt att veta om du lyckats övertyga eller om tonen fick personen att tystna. Fråga vad den andra fortfarande skulle vilja få sagt.",
    "En sak som kan vara lätt att missa i en nära relation är hur en invändning faktiskt togs emot. Om ni lämnade ett samtal med olika bilder av vad ni bestämt, försök minnas vilka ord var och en använde. Vad behövde du höra för att känna att ni förstått varandra?");
  const load=moment("N1","N6",
    "När kraven ökar kan ansträngningen ha börjat långt före själva händelsen. Du har redan tänkt på vad som kan gå fel när flera frågor samtidigt kräver besked. Dela gärna upp förberedelsen i ett val du kan göra i dag och ett som kräver mer information. På så sätt har du en ordning att återvända till också när det blir svårt att tänka klart.",
    "Under press skiftar bilden med tiden. Du kan ha ägnat kvällen åt att tänka på vad som kan gå fel och sedan vara den som behåller lugnet när det händer. Andra ser den senare delen. Det kan därför vara just under väntan du behöver sällskap eller ett tydligt besked om när du får veta mer.",
    "Det som överraskar kan vara hur snabbt en till synes enkel dag blir tung. Du oroar dig sällan långt i förväg men reagerar tydligt när flera krav kommer samtidigt. En tom halvtimme före en svår uppgift kan vara värd att skydda redan när dagen fortfarande ser lätt ut.",
    "Du ägnar sällan mycket tid åt oro och brukar ha kvar överblicken när det blir bråttom. Det är en tillgång för den som behöver ditt besked i ett svårt läge. En sak att se upp med är vad som får stå tillbaka. Kalendern kan visa att pauser och egna planer försvunnit långt innan arbetsmängden känns besvärande.",
    "Under en krävande vecka kan det vara värt att jämföra stunden då du fick veta vad som väntade med den då du behövde agera. När hade du störst nytta av någon annans stöd? Använd det svaret för att välja när du vill be om hjälp nästa gång.");
  const endings={
    E:"Nästa gång du planerar något med andra, välj själv formen för en del av träffen. Lägg märke till vad du då får sagt som annars brukar stanna i tanken. Det ger dig en ledtråd till vilka sammanhang du vill skapa mer plats för.",
    O:"Välj en vardagsvana du gärna vill förstå bättre. Behåll den del du uppskattar och ändra en enda detalj under några dagar. Det intressanta är vilket sätt du självmant går tillbaka till när försöket är över.",
    C:"Välj en enda uppgift nästa vecka och kom överens med mottagaren om vad som räcker. Jämför sedan den gränsen med var du själv skulle ha slutat. Där finns ett konkret beslut om hur du vill använda din tid framöver.",
    A:"Börja med ett samtal där något står på spel för er båda. Säg vad du själv hoppas på innan ni letar efter en gemensam lösning. Lyssna sedan efter vad den andra lägger till. Vilken del av er överenskommelse blev tydligare den här gången?",
    N:"Prova att berätta för någon du litar på när under en krävande dag du helst vill ha kontakt. Efteråt kan du jämföra den tidpunkten med när du faktiskt hade mest nytta av sällskap. Det ger dig något konkret att be om nästa gång."
  };
  const reasoning=moment("O5","O1",
    "När något fångar ditt intresse får både fantasin och lusten att förstå arbeta. Du kan först föreställa dig hur något skulle kunna bli och sedan börja ifrågasätta om det verkligen håller. Den ordningen är värd att lägga märke till. I ett tidigt samtal kan du be om utrymme för några olika idéer innan ni börjar granska dem.",
    "Du vill förstå principen bakom en lösning och utgår gärna från det som redan går att se. Ett konkret fall där något gick fel kan ge dig en väg in i en riktigt svår fråga. När du förklarar vad du kommit fram till kan du återvända till det fallet så att andra får följa hur du tänkte.",
    "När du föreställer dig en möjlighet blir den gärna konkret. En bild av hur en viss dag skulle kunna se ut säger dig mer än ett resonemang om alla tänkbara följder. Berätta om just den dagen för den som ska fatta beslut tillsammans med dig. Då blir det lättare att invända mot en detalj utan att hela idén går förlorad.",
    "Du tar gärna avstamp i det som finns framför dig. Om en ny lösning är svår att bedöma kan du be att få se den användas i ett riktigt ärende. Då får du också syn på sådant som en allmän beskrivning lätt hoppar över, till exempel vad den som ska använda lösningen behöver kunna från början.",
    "När en idé är ny, lägg märke till vad du söker först. Vill du se hur den skulle förändra en vanlig dag eller förstå hur någon kom på den? Det är en bra ledtråd till vilken fråga du vill ställa när ett förslag fortfarande är svårt att bedöma.");
  const supported=[
    [strong("O4","C2"),motive],[strong("O5","O1"),reasoning],[strong("C4","C5"),effort],[strong("C6","E3"),choice],
    [strong("E1","E2"),social],[strong("A1","A3"),bond],[strong("N2","A4"),friction],[strong("N1","N6"),load]
  ] as const;
  const paragraphs=[start,...supported.filter(([ok])=>ok).map(([,s])=>s)];
  if(paragraphs.length<3) paragraphs.push(readings[main][sign(main)>0?3:1].split(". ").slice(1).join(". "));
  if(link)paragraphs.push(link[3]);
  paragraphs.push(shared?.[1]??endings[main[0] as keyof typeof endings]);
  return {summary,paragraphs};
}
