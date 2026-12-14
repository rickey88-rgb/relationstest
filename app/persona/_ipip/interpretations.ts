import type { Facet } from "./bank";

// Every reading describes a situation, with a second, independently scored
// observation. An open question replaces the link when the second score is central.
type Reading = [
  meaning:string, low:string, middle:string, high:string,
  related:Facet, lower:string, question:string, higher:string
];
export const readings: Record<Facet,Reading> = {
  E1: [
    "Social värme handlar om hur lätt du kommer nära någon du nyss träffat.",
    "Du tar tid på dig i början. Vid en första middag hinner du känna efter vad du vill berätta. Ett kort meddelande dagen därpå kan visa intresse som var svårt att läsa av vid bordet.",
    "En enkel ingång kan göra stor skillnad. Jämför ett första möte där ni hade något att göra tillsammans med ett där hela kontakten hängde på småprat. När berättade du något personligt?",
    "Du får snabbt kontakt. När du tar upp något personligt redan under första samtalet får den andra en chans att göra detsamma. Ge också plats för korta svar från den som behöver tid.",
    "E2","En promenad på tu man hand passar din förkärlek för mindre sällskap.","Är det lättare att möta en ny person ensam eller genom andra?","I större sällskap, där du trivs, kan du välja vem du vill lära känna bättre."
  ],
  E2: [
    "Sällskaplighet beskriver hur mycket du uppskattar att ha många människor omkring dig.",
    "Du väljer gärna ett mindre sällskap. Där hinner ett samtal ta en oväntad vändning utan att ni tappar tråden. Den som bara ser dig tacka nej till en stor fest kan missa att du gärna ses i ett annat sammanhang.",
    "Storleken på gruppen ger bara en del av svaret. På en middag kan det vara skönt att röra sig mellan samtal och senare vilja sitta kvar med en person. När brukar det skiftet komma för dig?",
    "Ett rum fullt av människor har mycket att erbjuda dig. På en fest kan du gå från ett samtal till nästa och fånga upp flera olika perspektiv. En vän med något viktigt att berätta kan behöva en egen stund.",
    "N4","Du känner dig också ganska bekväm när andras blickar vänds mot dig.","Hur påverkas lusten att umgås om du själv får allas uppmärksamhet?","Du är mer tveksam inför att hamna i blickfånget. Att delta och att stå i centrum är två skilda behov."
  ],
  E3: [
    "Här syns hur gärna du tar initiativ och påverkar gruppens riktning.",
    "Du lämnar ofta första ordet åt andra. När flera förslag redan finns på bordet har du något att jämföra. Väntar du tills någon sammanfattar beslutet kan det däremot vara svårt att få in ett nytt alternativ.",
    "Det finns tillfällen då den som kan ämnet tar befälet och andra då den som blir otålig börjar. Tänk på senaste gången en grupp väntade på ett förslag. Vad fick dig att tala eller avvakta?",
    "Du tar gärna täten när en grupp står och väger. En fråga om vad ni ska hinna med kan räcka för att få fart på samtalet. Ditt första förslag får lätt stor tyngd när ingen ännu formulerat ett eget.",
    "A5","Du berättar också gärna vad du själv har bidragit med. Det gör din roll synlig.","Hur fördelar du äran när gruppen lyckas?","Du gör mindre väsen av din egen insats. Andra kan minnas beslutet bättre än vem som fick till det."
  ],
  E4: [
    "Aktivitetsnivån beskriver tempot i din vardag.",
    "Du föredrar att ha färre saker på gång. En ledig eftermiddag kan få kretsa kring ett enda ärende och ändå kännas väl använd. När andra bokar in flera stopp på vägen är det värt att säga hur mycket tid du vill ha.",
    "En full dag med korta ärenden och en hel dag med samma uppgift kan båda vara intensiva. Jämför hur lätt du kom igång igen efter lunch de båda dagarna. Vad gjorde tempot lagom?",
    "Du fyller gärna dagen med aktiviteter. När flera små saker behöver bli gjorda kan du utnyttja stunden mellan två tider väl. Om ett ärende drar över försvinner samma marginal snabbt.",
    "C4","Du håller gärna insatsen till vad uppgiften kräver. Antalet aktiviteter säger lite om hur mycket du vill finslipa varje del.","Vilken uppgift får mest av din tid när dagen fylls?","Du lägger dessutom gärna extra arbete på resultatet. Välj vilka delar som förtjänar den tiden."
  ],
  E5: [
    "Spänningssökande rör själva nöjet i fart, ovisshet och äventyr.",
    "Du väljer sällan en aktivitet för pirrets skull. Inför en resa kan det vara skönt att veta vad som väntar. Om andra vill lämna allt öppet kan ni i förväg enas om var dagen ska sluta.",
    "En överraskning i ett bekant sammanhang kan kännas helt annorlunda än ett äventyr där du har liten kontroll. Fundera på vad du själv skulle vilja få veta innan du tackar ja.",
    "Du uppskattar när utgången är oviss. Det kan räcka för att du ska vilja prova en ny aktivitet som andra tvekar inför. Låt också kostnaden i tid och pengar få plats i beslutet när lockelsen är som störst.",
    "O4","Till vardags trivs du med invanda sätt att göra saker. En utflykt och en ny vardagsrutin ställer olika krav.","Hur ofta längtar du efter omväxling i en helt vanlig vecka?","Du söker också omväxling i vardagen. Ett nytt sätt att göra något välbekant kan vara tillräckligt."
  ],
  E6: [
    "Glädje handlar om hur ofta du känner dig upprymd och visar att du har roligt.",
    "Stora glädjeuttryck hör till undantagen för dig. När en vän ordnat en fin kväll kan några ord om vad du särskilt uppskattade säga mer än ett leende som lätt går förbi.",
    "Ett skratt i stunden och en varm känsla långt efteråt är två sätt att uppleva glädje. Vilket av dem märks mest när du kommer hem efter en lyckad kväll?",
    "Din glädje tar ofta plats. När du skrattar åt något en vän berättar får vännen direkt veta vad som gick hem. I en grupp kan ett entusiastiskt mottagande också få ett preliminärt förslag att låta avgjort.",
    "O3","Du ägnar mindre uppmärksamhet åt att följa känslor i detalj. Ett konkret minne kan vara lättare att dela.","Vilka detaljer från en bra dag stannar kvar hos dig?","Du uppmärksammar känslor tydligt. Beskriv gärna ögonblicket då stämningen vände."
  ],
  O1: [
    "Fantasi är förmågan du använder när du i tanken prövar hur något skulle kunna bli.",
    "Du dagdrömmer sällan. När någon vill göra om ett rum kan ett foto eller en enkel skiss ge dig mer att utgå från än ett långt resonemang om möjligheter. Be om ett exempel tidigt i samtalet.",
    "Vissa idéer går lätt att se framför sig medan andra tar form först när du provar. Minns något du nyligen skapat. Vilken del fanns i huvudet från början och vad upptäckte du under tiden?",
    "Du tillbringar gärna tid i egna tankevärldar. Långt innan en resa är bokad kan du ha föreställt dig flera sätt att tillbringa första dagen. Be någon välja mellan två av förslagen när alternativen börjar bli många.",
    "O5","Du föredrar konkreta exempel när en diskussion blir teoretisk.","Vad händer med en idé när du försöker förklara hur den skulle fungera?","Du tycker också om att pröva resonemang. Där kan du undersöka vad som behöver vara sant för att en idé ska fungera."
  ],
  O2: [
    "Konstintresse handlar om vilken plats bilder, poesi och skönhetsupplevelser tar i ditt liv.",
    "De uttrycksformer som frågorna tar upp lockar dig i mindre grad. Om någon vill dela ett konstverk kan berättelsen om varför det betyder något för just den personen bli en bättre ingång till samtalet.",
    "Det kan vara en enskild textrad eller en viss miljö som fångar dig. Jämför något du har valt att ha framme hemma med något du knappt lägger märke till. Vad fick dig att välja det första?",
    "Du dröjer gärna kvar vid en bild, en text eller en vacker omgivning. När du inreder ett rum kan du använda ett enda fotografi för att visa andra vilken stämning du vill skapa.",
    "O3","Börja gärna med det som faktiskt syns eller hörs när någon ber dig beskriva ett intryck.","Vad lägger du först märke till i en miljö du tycker om?","Du känner tydligt hur något berör dig. Ett minne av en plats kan därför vara en bra utgångspunkt för ett samtal om känslor."
  ],
  O3: [
    "Här handlar det om hur starkt du upplever känslor och hur mycket uppmärksamhet de får.",
    "Du lägger mindre vikt vid känslornas skiftningar. När ett besked kommer kan det vara enklare att först reda ut vad som hände. Ge dig själv möjlighet att återkomma om du märker först senare vad beskedet betydde.",
    "En del känslor märks medan ett samtal pågår, andra blir tydliga på vägen hem. När du ändrat uppfattning om ett besked i efterhand, vad var det du då fick syn på?",
    "Du fångar ofta upp vad som händer inom dig. I ett svårt samtal kan du sätta ord på ögonblicket när du blev besviken. Det ger den andra något konkret att svara på utan att du behöver gissa avsikten.",
    "A6","När en annan person berörs kan en direkt fråga hjälpa dig att förstå just den personens upplevelse.","Hur tar du reda på vad den andra kände i samma stund?","Du berörs lätt av andras svårigheter. Ge också den andra utrymme att själv beskriva sin reaktion."
  ],
  O4: [
    "Det här delområdet beskriver hur gärna du byter miljö, vana eller arbetssätt.",
    "Du återvänder gärna till det välbekanta. En väl inarbetad rutin kan spara många små beslut en stressig morgon. När en rutin tar allt längre tid kan det löna sig att prova ett enda nytt steg.",
    "Viljan till förändring kan bero på vem som föreslår den. Jämför en vana du själv bytte ut med en ny ordning någon annan införde. Hur lång tid tog det innan du visste vad du tyckte?",
    "Du söker gärna omväxling. När en arbetsuppgift går på tomgång kan du hitta ett nytt sätt att angripa den. Bestäm vad du vill se hända innan du byter igen, så får också en lovande metod tid att fungera.",
    "C5","Att komma igång kostar dig en del kraft. Ett tydligt första moment kan underlätta även när upplägget är väl valt.","Vad behöver finnas på plats för att du ska komma igång?","Du brukar omsätta en plan i handling. Det ger dig möjlighet att följa ett försök hela vägen."
  ],
  O5: [
    "Intresset för idéer gäller lusten att tänka abstrakt och läsa krävande texter. Frågorna mäter ingen begåvning.",
    "Du vill gärna se vad ett resonemang betyder i praktiken. Ett verkligt fall kan hjälpa en hel grupp att förstå frågan. Prova gärna tanken på ytterligare ett fall innan ni bestämmer er för en allmän regel.",
    "Ett svårt resonemang kan bli intressant först när det förklarar något du redan undrar över. Vilken fråga fick dig senast att fortsätta läsa trots att du behövde gå tillbaka flera gånger?",
    "Du går gärna till botten med en idé. När två personer kommer fram till olika svar kan du bli nyfiken på vilka antaganden de utgår från. Det blir särskilt användbart när samma problem återkommer i olika skepnader.",
    "C6","Du går samtidigt snabbt till beslut. Lämna utrymme för en invändning innan du väljer.","När har du tänkt tillräckligt för att kunna välja?","Du väger också gärna följderna. En tid för beslut kan hjälpa när det alltid finns en till fråga att ställa."
  ],
  O6: [
    "Originalets frågor om värderingar blandar politiska ord, röstning och synen på rätt och fel.",
    "Din poäng ligger i den lägre delen av originalskalan. Två personer kan hamna här av skilda skäl, till exempel för att de tolkar en politisk beteckning olika.",
    "Mittläget kan rymma helt olika ställningstaganden. Att vara säker på vad som är rätt i en enskild fråga säger lite om hur du ställer dig i nästa.",
    "Din poäng ligger i den övre delen av originalskalan. En politisk beteckning kan väcka olika associationer beroende på var och när man har mött den.",
    "O6","", "Värdet ingår i öppenhet. Rapporten drar inga slutsatser om hur du röstar och använder det inte för personliga råd.", ""
  ],
  C1: [
    "Tilltro till den egna förmågan handlar om hur säker du känner dig på att klara det du tar dig an.",
    "Du kan tvivla på att du kommer i mål även med en tydlig uppgift. Be om respons på en tidig version. Då får du veta vilka delar du redan behärskar och var du skulle ha nytta av stöd.",
    "Det kan vara en sak att veta hur du ska börja och en annan att bedöma om resultatet håller. Tänk på en uppgift du klarade nyligen. När under arbetet blev du säker på att det skulle gå?",
    "Du litar på att du kan ro en uppgift i hamn. Det gör det lättare att tacka ja innan varje detalj är klar. I ett nytt sammanhang kan någon med erfarenhet hjälpa dig att upptäcka vad som brukar ta längst tid.",
    "C5","Själva starten är en annan fråga för dig. En första tid i kalendern kan göra skillnad.","Hur ser ditt första steg ut när uppgiften är ny?","Du brukar också komma igång med det du föresatt dig. En tidig avstämning kan då handla om kvaliteten på det du redan gjort."
  ],
  C2: [
    "Ordningsamhet gäller hur gärna du ger saker en bestämd plats och plockar undan efter dig.",
    "Du låter gärna sådant du arbetar med ligga framme. En uppslagen bok på bordet kan påminna dig om var du slutade. Delar du ytan med någon kan en egen bricka för pågående arbete göra det enklare för er båda.",
    "En del ytor kan vara viktiga att hålla fria medan andra får bära spår av dagens arbete. Var börjar du leta när något är borta? Där kan det löna sig att ge saken en fast plats.",
    "Du vill gärna kunna hitta det du behöver direkt. När andra ska ta över en uppgift kan en ordnad arbetsplats spara många frågor. I en brådskande situation räcker det ibland att ordna just det ni behöver nu.",
    "C3","Om en gemensam rutin börjar kännas onödig, tala om för de andra vad du vill ändra.","Vilken ordning behöver fler än du kunna lita på?","Du tar överenskommelser på allvar. En enkel gemensam regel kan vara lättare att hålla än flera outtalade förväntningar."
  ],
  C3: [
    "Pliktkänsla beskriver hur bindande löften, regler och överenskommelser känns för dig.",
    "Du lämnar utrymme för att ompröva ett åtagande. Det kan vara rimligt när omständigheterna ändras. Den som byggt sin egen plan på ditt besked behöver få veta i god tid att ni behöver en ny överenskommelse.",
    "Två löften kan båda vara viktiga och ändå krocka. Tänk på vem du kontaktade först när du senast fick ändra en plan. Vad avgjorde vilket åtagande du höll fast vid?",
    "Du lägger stor vikt vid att hålla vad du lovat. Den som väntar på din del kan planera sin tid därefter. När ett litet uppdrag växer kan du behöva ta upp villkoren på nytt innan du arbetar vidare.",
    "A3","Du erbjuder mer sällan hjälp spontant. Det kan underlätta om andra frågar rakt ut vad de behöver få gjort.","När övergår ett erbjudande om hjälp till ett löfte för dig?","Du erbjuder gärna hjälp. Säg hur mycket tid du har redan när du sträcker ut handen."
  ],
  C4: [
    "Prestationssträvan gäller hur mycket kraft du vill lägga på att nå ett gott resultat.",
    "Du kan släppa en uppgift när den fyller sitt syfte. Det sparar tid när någon bara behöver ett första förslag. Om ni har olika bilder av vad som räcker, be att få se ett exempel på en färdig version.",
    "En detalj du själv bryr dig om kan få en extra timme medan du snabbt avslutar en annan uppgift. Vad brukar avgöra när du är nöjd med ett arbete som ingen annan ska bedöma?",
    "Du arbetar gärna vidare när det redan finns något användbart att visa. Det märks till exempel när du provar en instruktion på någon som aldrig sett den förut. Ta reda på vilken förbättring som spelar störst roll för mottagaren.",
    "C1","När du tvivlar på resultatet ger respons från mottagaren ett bättre underlag än ännu en egen genomgång.","Hur vet du att din bedömning av kvaliteten stämmer?","Din tilltro till den egna förmågan gör det naturligt att själv föreslå när arbetet är klart."
  ],
  C5: [
    "Självdisciplin handlar om steget från avsikt till handling och om att fortsätta när det tar emot.",
    "Det kan dröja innan du får fart på en plan. Ett oskrivet brev blir lätt kvar hela veckan. Att skriva första meningen medan ärendet är aktuellt ger dig något att återvända till när du har mer tid.",
    "Starten och avslutningen kan kräva olika mycket av dig. Om en uppgift ofta blir liggande, se efter vad som hände precis före avbrottet. Saknades ett beslut, tid eller lust att fortsätta?",
    "Du brukar få saker gjorda även när den första lusten lagt sig. Det är värdefullt i ett arbete som kräver många små insatser. Stanna upp vid en naturlig paus och kontrollera att uppgiften fortfarande behövs.",
    "N5","Du har dessutom lätt att avstå från något lockande. Använd en ostörd stund till det steg du helst vill ha gjort.","Vad kan få dig att lämna en uppgift mitt i?","När något lockar är det svårt för dig att sluta i tid. Spara gärna det avbrottet tills du nått en tydlig hållpunkt."
  ],
  C6: [
    "Eftertanke rör hur länge du överväger följderna innan du handlar.",
    "Du går snabbt från tanke till handling. Ett enkelt val som går att göra om kan vara avklarat på några minuter. När ett ja också binder andra människor är det värt att hinna fråga dem först.",
    "Hur lätt ett beslut går att ändra kan påverka hur mycket tid du ger det. Vilket av dina senaste val fick vänta över natten? Minns om du fick ny information eller bara behövde tänka i fred.",
    "Du vill hinna se följderna innan du väljer. Ett erbjudande om en ny uppgift kan få dig att tänka igenom hur nästa månad skulle se ut. Vid mindre val kan du spara tid genom att bestämma vad du behöver veta på förhand.",
    "N1","Oro inför framtiden tar liten plats. En fråga om vad som skulle kunna gå fel kan komplettera bedömningen.","Vilka frågor ger ny information och vilka återkommer utan att hjälpa dig vidare?","Oro inför framtiden tar plats hos dig. Skilj gärna på det du kan undersöka och det som får vara ovisst."
  ],
  A1: [
    "Tillit handlar om vilka avsikter du brukar tillskriva andra när du ännu vet ganska lite om dem.",
    "Du vill se hur någon handlar innan du ger ett större förtroende. Ett litet gemensamt åtagande kan ge dig den erfarenheten. Förklara gärna varför du ber om en avstämning så att den andra förstår vad du behöver.",
    "Du kan anförtro en vän något personligt och ändå vilja få en praktisk överenskommelse på pränt. Vad behöver du veta om en ny bekantskap innan du låter personen ta ansvar för något viktigt?",
    "Du räknar ofta med att andra vill väl. Det kan ge en ny samarbetspartner frihet att hitta sitt eget sätt att lösa uppgiften. En tydlig överenskommelse hjälper även när ni har goda avsikter men olika bilder av målet.",
    "A4","Du tar gärna strid när något blir fel. En tidig avstämning kan reda ut ett missförstånd innan det växer.","Hur reagerar du när någon bryter en överenskommelse för första gången?","Du undviker gärna hårda motsättningar. Ta upp ett brutet löfte medan händelsen fortfarande är lätt att beskriva."
  ],
  A2: [
    "Frågorna gäller hur du ser på att skaffa dig fördelar på andras bekostnad.",
    "Du känner igen dig i flera av de sätten att få din vilja igenom. När ni fördelar något ni båda vill ha, pröva att beskriva villkoren från den andras plats. Vilken information skulle du själv vilja ha inför beslutet?",
    "En förhandling kan se olika ut beroende på vad båda känner till. Tänk på en gång när du hade mer information än den andra. Vad valde du att berätta innan ni kom överens?",
    "Du tar avstånd från att utnyttja någon för egen vinning. När ni ska dela en kostnad kan du göra villkoren synliga för båda redan från början. Då blir det också lättare att förklara vad du själv vill få ut av uppgörelsen.",
    "A5","Du berättar gärna vad du själv tillför. Be gärna den andra beskriva sitt bidrag på samma villkor.","Hur väger du din egen insats mot någon annans?","När du sällan framhäver dig själv kan en konkret beskrivning av ditt bidrag hjälpa er att fördela ansvaret."
  ],
  A3: [
    "Hjälpsamhet gäller hur gärna du lägger tid och kraft på att underlätta för andra.",
    "Du är sparsam med att erbjuda din tid. Det ger utrymme för egna åtaganden. Någon som har svårt att be om hjälp kan uppskatta ett begränsat erbjudande, till exempel att du läser igenom ett brev en gång.",
    "En förfrågan med ett tydligt slut kan kännas annorlunda än ett löpande ansvar. Tänk på senaste gången du hjälpte någon. Vad fick dig att avgöra hur mycket tid du kunde lägga?",
    "Du ställer gärna upp. När en vän ska flytta kan du vara den som erbjuder skjuts innan någon hunnit fråga. Ta reda på om det är skjuts, packning eller sällskap som skulle göra störst skillnad just då.",
    "A6","Du går lättare in i den praktiska frågan än i själva känslan. Fråga gärna hur situationen har varit för den andra.","Vad brukar du lägga märke till först när någon behöver stöd?","Andras svårigheter berör dig lätt. En fråga om vad personen önskar kan avgöra om det är dags att lyssna eller göra något."
  ],
  A4: [
    "Den här delen av samarbete handlar särskilt om hur du möter motstånd, gräl och hårda ord.",
    "Du är beredd att ta strid och ibland ge igen. En motsättning blir då svår att missa. Om ni fastnar i vem som sa vad kan en fråga om vad som behöver ändras föra samtalet framåt.",
    "Samma invändning kan väcka olika svar i ett enskilt samtal och inför en grupp. När du senast valde att släppa en diskussion, hade ni löst problemet eller behövde ni återkomma?",
    "Du avstår ofta från att ge igen. Det kan göra det lättare att fortsätta prata även när den andra uttrycker sig hårt. Tala om vilken del du fortfarande invänder mot så att lugnet inte tas för ett ja.",
    "E3","När du helst låter andra börja kan det hjälpa att skriva ned din viktigaste invändning före mötet.","Vem brukar föreslå hur ni ska gå vidare?","Du tar gärna ledningen. Be båda sidor att formulera vad ni vill ha löst innan du föreslår nästa steg."
  ],
  A5: [
    "Blygsamhet rör hur du värderar och lyfter fram dina egna förtjänster.",
    "Du ger dina egna förtjänster utrymme. När någon ska fördela ansvar kan ett tydligt exempel på vad du gjort göra valet enklare. Berätta också om de delar andra gjorde för att helheten skulle fungera.",
    "Det är ofta enklare att svara på en direkt fråga om sin insats än att själv föra den på tal. Vad skulle en utomstående få veta om din roll om du beskrev senaste gången ni lyckades tillsammans?",
    "Du gör sällan ett stort nummer av din insats. Då finns det plats att lyfta fram vad andra gjorde. Den som bara ser slutresultatet kan också behöva höra vilken del som var din för att veta vad den kan be dig om nästa gång.",
    "C1","Du känner viss tvekan inför den egna förmågan. Ett avslutat arbete ger ett konkret exempel att utgå från.","Hur väl motsvarar det du berättar vad du själv tycker att du klarar?","Du litar på att du kan klara en uppgift. Hur mycket du berättar om den förmågan är en annan sak."
  ],
  A6: [
    "Medkänsla gäller hur starkt du berörs när andra har det svårt.",
    "Du känner mindre igen dig i att dras in i andras bekymmer. När någon berättar om en förlust kan en enkel fråga om vad som varit svårast ge dig en ingång. Vänta in svaret innan du erbjuder en lösning.",
    "Det kan vara lättare att känna med en person du känner väl än med någon du bara läst om. Vilka detaljer gör en annan människas situation begriplig för dig?",
    "Du berörs lätt av vad andra går igenom. När en grupp ska fatta beslut kan du uppmärksamma vem som får bära följderna. Fråga gärna den det gäller hur den själv ser på saken innan du för dess talan.",
    "N6","Du behåller ofta överblicken under press. Det kan ge dig tid att lyssna färdigt även en intensiv dag.","Hur mycket utrymme finns det att lyssna när du själv har en krävande dag?","När dina egna krav hopar sig blir det svårare att tänka klart. Bestäm gärna när du har tid att lyssna i lugn och ro."
  ],
  N1: [
    "Oro gäller hur lätt tankarna söker sig till sådant som kan gå fel.",
    "Du ägnar sällan mycket tid åt att föreställa dig det värsta. Medan du väntar på besked kan andra saker få din uppmärksamhet. Inför ett beslut med stora följder kan det vara värdefullt att fråga vad någon annan ser för risk.",
    "Ovisshet tar olika mycket plats beroende på vad som står på spel. Tänk på en gång när du väntade på ett svar. När ledde tankarna till en användbar förberedelse och när gick de runt?",
    "Du tänker lätt på vad som kan gå snett. Inför en resa kan det få dig att hitta en alternativ väg i god tid. När en reservplan redan finns kan du bestämma vid vilket besked du behöver ta fram den.",
    "C2","Saker omkring dig får gärna ligga framme. En synlig påminnelse kan vara praktisk inför en viktig dag.","Vad i dina förberedelser gör störst skillnad för hur väntan känns?","Du vill gärna ha saker på plats. En färdigpackad väska kan bli en tydlig signal om att förberedelserna är klara."
  ],
  N2: [
    "Ilska beskriver hur lätt något väcker irritation och hur stark reaktionen blir.",
    "Det krävs en del för att du ska bli arg. Ett klumpigt formulerat besked behöver därför sällan avbryta ett samtal. Om ett litet irritationsmoment återkommer kan du ändå vilja säga till redan andra gången.",
    "En enstaka försening och ett återkommande brutet löfte kan kännas helt olika. Tänk på senaste gången du blev irriterad. Var det händelsen i sig eller att den upprepades som spelade störst roll?",
    "Ilskan kan komma snabbt. När någon avbryter dig flera gånger märker du kanske direkt att en gräns är nådd. Ge dig tid att välja vad du vill få ändrat innan du svarar på det sista som sades.",
    "A4","Du känner igen dig i att ge svar på tal. Hur skarpt du svarar behöver inte motsvara hur arg du blev.","Hur stor del av det du känner märks i ditt svar?","Du håller ofta tillbaka hårda ord. Andra kan behöva höra vad som störde dig även när tonen är vänlig."
  ],
  N3: [
    "Här ingår både stunder av nedstämdhet och hur du ser på dig själv när något går emot dig.",
    "Du känner sällan igen dig i de tyngre stämningslägena som beskrivs i frågorna. Om en motgång ändå dröjer sig kvar kan det vara hjälpsamt att beskriva för en närstående vad som skiljer dagen från en vanlig dag.",
    "Att vara besviken på ett resultat och att vara missnöjd med sig själv är olika erfarenheter. Tänk tillbaka på en motgång. Vilka ord använde du om själva händelsen och vilka använde du om dig själv?",
    "Du känner igen dig i nedstämdhet eller en sträng blick på dig själv. Efter ett bakslag kan en enskild händelse färga bilden av en hel vecka. Beskriv gärna för någon vad som hände och vad som kändes tyngst.",
    "E6","Stark upprymdhet tar också mindre plats. Lägg märke till stunder av stilla tillfredsställelse när du ser tillbaka på veckan.","Vilken plats fick de goda stunderna när du tänkte tillbaka på veckan?","Du beskriver också stunder av stark glädje. Båda frågorna behövs för att förstå hur en vecka kan kännas."
  ],
  N4: [
    "Social osäkerhet rör obehaget som kan uppstå när du blir uppmärksammad eller närmar dig någon.",
    "Du är förhållandevis bekväm när blickarna vänds mot dig. Det kan göra det lätt att fråga om något som flera undrar över. Ge andra möjlighet att höra av sig efteråt om de har svårt att ta ordet där och då.",
    "Vem som lyssnar kan spela stor roll. Jämför att be en bekant om en tjänst med att ställa en enkel fråga inför en hel grupp. I vilken situation tänkte du mest på hur du skulle uppfattas?",
    "Det kan ta emot att ta kontakt eller hamna i centrum. På en träff kan det hjälpa att börja med en enda person medan ni väntar på de andra. Då finns det någon att vända sig till när gruppen blir större.",
    "E1","Du vill också ha tid på dig med nya bekantskaper. Flera korta möten kan passa bättre än ett långt.","När i ett nytt möte brukar du känna dig hemma?","Du brukar snabbt bli bekväm med nya människor. Det första steget och resten av samtalet kan kännas helt olika."
  ],
  N5: [
    "Här gäller det hur svårt det är att stå emot något som lockar eller att sluta när du har fått nog.",
    "Du kan ofta hålla en gräns du bestämt i förväg. Om du valt att se ett avsnitt av en serie är det fullt möjligt att stänga av där. Lägg märke till vad som gör just det beslutet enkelt.",
    "Det är olika saker att tacka nej från början och att avbryta något som redan är roligt. Tänk på senaste gången du höll på längre än du tänkt. Var fanns ett naturligt tillfälle att sluta?",
    "Det kan vara svårt att sluta när något är riktigt lockande. Ett avsnitt till kan kosta mer av kvällen än du tänkt. Om du vill ha tid över till annat, välj i förväg vad du ska göra när eftertexterna börjar.",
    "C6","Du fattar också beslut snabbt. En bestämd paus före nästa val ger dig tid att känna efter.","När är det lättast att bestämma hur mycket som räcker?","Du tänker gärna igenom beslut. Prova att välja en hållpunkt redan innan du börjar."
  ],
  N6: [
    "Känslighet för press handlar om vad som händer med överblicken när kraven stiger.",
    "Du behåller ofta lugnet när flera saker händer samtidigt. I ett stökigt läge kan du skilja det som kräver svar nu från det som kan vänta. En titt på kalendern kan visa hur full veckan är även när det känns hanterbart.",
    "Tidspress och motstridiga önskemål kan påverka dig olika. Minns en dag när det blev svårt att prioritera. Behövde du mer tid eller ett besked om vad som fick vänta?",
    "När flera krav kommer samtidigt kan det vara svårt att välja var du ska börja. Be den som lägger till en uppgift att också säga vad som får vänta. Det ger dig en konkret ordning att följa medan tempot är högt.",
    "E4","Du föredrar ett lugnare tempo. Ge gärna nästa uppgift en egen starttid.","Hur känns det när tempot är högt men du själv bestämmer ordningen?","Du har gärna mycket på gång. En full dag du själv valt kan kännas annorlunda än flera oväntade krav på en gång."
  ],
};
