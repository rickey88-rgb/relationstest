import type { Facet } from "./bank";

// Each pole has an observation, an opportunity and a possible difficulty.
// The central band uses a question because the score alone does not distinguish
// consistent midpoint responses from different responses that cancel out.
type Reading = [string, string, string];
export const readings: Record<Facet, [string, Reading, string, Reading]> = {
  E1: [
    "Hur lätt du känner dig hemma med nya människor.",
    ["Du tycks vilja ha lite avstånd i början.","Du kan låta förtroende växa i egen takt.","Den som söker kontakt kan bli osäker på ditt intresse."],
    "Vilka personer är det lättast att närma sig?",
    ["Du verkar snabbt kunna känna dig bekväm med andra.","Ett första samtal kan bli mindre spänt.","Den du möter kan behöva längre startsträcka."],
  ],
  E2: [
    "Hur du trivs i stora sällskap och bland många intryck.",
    ["Du verkar föredra färre personer omkring dig.","I små grupper får enskilda samtal plats.","Ett stort mingel kan kräva mer förberedelse."],
    "Gör det skillnad om du känner gästerna?",
    ["Du verkar trivas med många människor omkring dig.","Du kan få ut mycket av att byta samtalspartner.","En lugn kväll kan kännas tunn när du längtar efter sällskap."],
  ],
  E3: [
    "I vilken mån du brukar ta ledningen.",
    ["Du tycks gärna låta någon annan börja.","Gruppen får tid att formulera egna förslag.","Din idé kanske aldrig kommer upp om andra tar över."],
    "Vem brukar börja när ingen har fått en roll?",
    ["Du beskriver att du gärna tar ledningen.","Du kan ge ett stillastående samtal en riktning.","Ett tidigt förslag kan uppfattas som ett färdigt beslut."],
  ],
  E4: [
    "Hur mycket aktivitet som brukar fylla din dag.",
    ["Du beskriver ett lugnare tempo.","Du kan ge en uppgift gott om utrymme.","Täta byten kan kännas påfrestande."],
    "Hur skiljer sig en ledig dag från en dag med många måsten?",
    ["Du beskriver en vardag med mycket på gång.","Ett högt tempo kan passa när många saker behöver hända.","Pauser kan försvinna ur kalendern."],
  ],
  E5: [
    "Hur gärna du söker spänning och äventyr.",
    ["Du verkar sällan söka spänning för dess egen skull.","Du kan välja det förutsägbara när andra vill chansa.","Ett ovant försök kan se mer riskabelt ut än det är."],
    "Vilken osäkerhet känns rolig och vilken känns onödig?",
    ["Du verkar uppskatta spänning.","Du kan vara villig att prova ett oprövat upplägg.","Det mest lockande alternativet kan få förtur framför det säkraste."],
  ],
  E6: [
    "Hur mycket glädje och positiva förväntningar du beskriver.",
    ["Du känner igen dig mindre i starka uttryck för glädje.","Du kan ge mer lågmälda positiva upplevelser ett språk.","Andra kan ha svårt att se när du är nöjd."],
    "När syns det på dig att du har roligt?",
    ["Du känner igen dig i att ha roligt och visa glädje.","Andra kan lätt se vad du uppskattar.","Entusiasm kan göra invändningar svårare att höra."],
  ],
  O1: [
    "Hur gärna tankarna går till egna bilder och föreställningar.",
    ["Du tycks ägna mindre tid åt dagdrömmar.","Ett konkret exempel kan ge dig en snabb start.","En öppen idéövning kan behöva tydliga ramar."],
    "Vad brukar sätta fart på din fantasi?",
    ["Du beskriver en livlig inre bildvärld.","Du kan föreställa dig flera möjliga fortsättningar.","Det kan bli svårt att välja en av alla idéer."],
  ],
  O2: [
    "Vilken plats konst, poesi och skönhetsupplevelser har för dig.",
    ["Konst och poesi tycks ha en mindre plats för dig.","Du kan fråga vad något ska användas till när andra diskuterar form.","Konst som ingång till ett samtal kan kännas avlägsen."],
    "Vilka uttryck fångar din blick utanför ett museum?",
    ["Du beskriver ett tydligt estetiskt intresse.","Du kan upptäcka detaljer i en bild eller miljö.","En miljö som skaver kan stjäla uppmärksamhet."],
  ],
  O3: [
    "Hur starkt du upplever och uppmärksammar känslor.",
    ["Du känner igen dig mindre i att uppmärksamma starka känslor.","Du kan börja med händelseförloppet i ett laddat samtal.","En känsloreaktion kan behöva mer tid för att få ett namn."],
    "Hur snabbt märker du vad du känner efter ett besked?",
    ["Du verkar ofta lägga märke till känslor.","Du kan sätta ord på en stämning medan den pågår.","Din bild av någon annans känsla kan behöva stämmas av."],
  ],
  O4: [
    "Hur gärna du växlar mellan välkända och nya sätt att göra saker.",
    ["Du verkar trivas med välbekanta sätt att göra saker.","Det går att bygga vidare på fungerande rutiner.","En plötslig ändring kan behöva en tydlig anledning."],
    "När känns en ny rutin värd besväret?",
    ["Du tycks gärna söka variation.","Du kan få syn på nya vägar när en rutin kärvar.","En fungerande rutin kan bytas ut innan den hunnit ge effekt."],
  ],
  O5: [
    "Intresse för abstrakta resonemang och krävande läsning. Här mäts ingen intelligens.",
    ["Du verkar föredra konkret innehåll framför långa teoretiska resonemang.","Du kan be om ett tillämpbart exempel tidigt.","En idé kan behöva få vara oprövad en stund."],
    "Vilket ämne skulle du gärna läsa en svår text om?",
    ["Du verkar uppskatta att arbeta med idéer och teori.","Du kan hålla liv i en svår fråga genom att undersöka antaganden.","Ett samtal kan stanna vid principer när ett konkret svar behövs."],
  ],
  O6: [
    "Originalets frågor om röstning, rätt och fel samt samhällssyn är kulturberoende.",
    ["Dina svar ligger mot den lägre änden av originalnyckeln.","Ett konkret exempel kan klargöra vad du vill bevara.","Orden kan betyda olika saker för olika deltagare."],
    "Vilka av orden i frågorna kändes svåra att översätta till din vardag?",
    ["Dina svar ligger mot den högre änden av originalnyckeln.","Du kan använda en sakfråga för att tydliggöra vad du vill ompröva.","Skalan kan inte avgöra hur du röstar eller hur tolerant du är."],
  ],
  C1: [
    "Din egen upplevelse av att kunna slutföra uppgifter med gott resultat.",
    ["Du beskriver mindre tilltro till att klara uppgifter utan besvär.","En tidig avstämning kan göra stöd lättare att be om.","Tvekan kan göra första steget onödigt stort."],
    "Vilken uppgift vet du hur du ska börja med?",
    ["Du verkar lita på din förmåga att få saker gjorda.","Du kan ta dig an en uppgift utan många försäkringar.","Du kan underskatta nyttan av hjälp vid en ny sorts uppgift."],
  ],
  C2: [
    "Hur gärna du håller ordning på saker i din omgivning.",
    ["Du verkar ha lättare att lämna saker framme.","Du kan ha det du arbetar med nära till hands.","Gemensamma ytor kan bli svåra för andra att använda."],
    "Var spelar det störst roll att saker ligger på sin plats?",
    ["Du tycks uppskatta att saker har en bestämd plats.","Du kan göra ett gemensamt utrymme lätt att hitta i.","Återställning kan ta tid från nästa uppgift."],
  ],
  C3: [
    "Hur du beskriver löften, regler och åtaganden.",
    ["Du känner igen dig mindre i att alltid följa regler och löften.","Ett åtagande kan omprövas när förutsättningar ändras.","Den som räknar med ett löfte behöver tidig information om ändringar."],
    "Vad gör du när två löften krockar?",
    ["Du beskriver en stark vilja att hålla det du lovat.","Andra kan få tydliga besked om vad de kan räkna med.","Det kan bli svårt att omförhandla ett för stort löfte."],
  ],
  C4: [
    "Hur mycket ansträngning du brukar lägga på en uppgift.",
    ["Du verkar oftare stanna när insatsen räcker.","Du kan spara tid när ett enkelt resultat duger.","En uppgift med otydliga krav kan få för lite tid."],
    "Vilka saker vill du göra lite bättre än vad som krävs?",
    ["Du tycks gärna lägga extra kraft på det du gör.","Du kan höja kvaliteten även på sista delen av ett arbete.","Det kan vara svårt att avgöra när något är klart."],
  ],
  C5: [
    "Hur du kommer igång och fullföljer en plan.",
    ["Du beskriver en högre tröskel för att börja eller följa en plan.","En liten startuppgift kan ge snabb återkoppling om vad som behövs.","Ett sent första steg kan göra slutet bråttom."],
    "Var i en plan brukar det ta stopp?",
    ["Du verkar ofta kunna omsätta planer i handling.","Du kan hålla arbetet igång efter den första entusiasmen.","En gammal plan kan bli kvar trots att uppgiften har ändrats."],
  ],
  C6: [
    "Hur mycket du tänker efter innan du handlar.",
    ["Du beskriver att du ofta går snabbt till handling.","Små beslut kan bli av medan möjligheten finns.","Ett svårt beslut kan få för lite betänketid."],
    "Vilka beslut brukar du sova på?",
    ["Du tycks gärna tänka efter innan du agerar.","Du kan upptäcka följder innan du binder dig.","Även små val kan få vänta på mer information."],
  ],
  A1: [
    "I vilken mån du brukar utgå från att andra vill väl.",
    ["Du tycks vilja ha mer underlag innan du litar på någon.","Du kan be om ett konkret besked innan du förbinder dig.","En kontrollfråga kan uppfattas som misstro."],
    "Vad behöver du få se innan du litar på en ny kontakt?",
    ["Du beskriver en benägenhet att lita på andra.","Du kan ge en ny kontakt en chans tidigt.","Viktiga villkor kan förbli outtalade."],
  ],
  A2: [
    "Hur du förhåller dig till att vinna fördelar på andras bekostnad.",
    ["Du känner igen dig i fler av frågorna om att gynna egna intressen på andras bekostnad.","Att se din egen vinning tydligt kan ge dig ett tillfälle att förklara den öppet.","Andra kan få svårt att bedöma om villkoren är rättvisa."],
    "När blir en egen fördel också en kostnad för någon annan?",
    ["Du tar oftast avstånd från att utnyttja andra för egen vinning.","Du kan vara tydlig med vilka metoder du vill undvika.","Det kan krävas övning att samtidigt föra fram dina egna behov."],
  ],
  A3: [
    "Hur mycket tid och omtanke du ger åt andra.",
    ["Du beskriver mindre utrymme för att hjälpa andra.","Du kan sätta en tydlig gräns för tillgänglighet.","Den som väntar på ett erbjudande om hjälp kan bli utan."],
    "Vem brukar få din tid när flera ber om hjälp?",
    ["Du verkar gärna avsätta tid för att hjälpa.","Du kan vara den som tar det första praktiska steget när någon har det svårt.","Du kan hinna lova hjälp innan du vet vad som behövs."],
  ],
  A4: [
    "Hur du beskriver bråk, hårda ord och viljan att ge igen.",
    ["Du känner igen dig mer i att ta strid eller ge igen.","Att märka en konflikt tidigt ger en chans att uttrycka vad som skaver.","Ett hårt svar kan få sakfrågan att försvinna."],
    "Vad brukar få dig att avbryta ett gräl?",
    ["Du beskriver att du sällan tar till hårda ord eller ger igen.","En motsättning kan få stanna vid en sakfråga.","En annan person kan missa hur viktig frågan är för dig."],
  ],
  A5: [
    "Hur du värderar och framhäver dina egna egenskaper.",
    ["Du uttrycker en positiv bild av dig själv eller framhäver gärna egna förtjänster.","Du kan ha lätt att beskriva ditt bidrag.","Det kan behövas utrymme för andras insatser i samma berättelse."],
    "När berättar du gärna om något du gjort bra?",
    ["Du verkar återhållsam med att framhäva dig själv.","Du kan lämna plats åt andras bidrag.","Den som inte såg arbetet kan missa din del."],
  ],
  A6: [
    "Hur du beskriver din medkänsla med människor i svåra situationer.",
    ["Du känner igen dig mindre i beskrivningar av att leva dig in i andras problem.","En konkret fråga kan hjälpa dig att ta reda på vilket stöd som behövs.","Den som söker förståelse kan behöva höra att du har lyssnat."],
    "Vad gör ett problem lättare att leva sig in i?",
    ["Du verkar lätt beröras av andras svårigheter.","Du kan uppmärksamma vem som drabbas av ett beslut.","Det kan bli tungt att följa flera personers bekymmer samtidigt."],
  ],
  N1: [
    "Hur lätt tankarna går till det som kan gå fel.",
    ["Du beskriver relativt lite oro.","Du kan hålla uppmärksamheten på det som händer nu.","En farhåga som någon annan har kan behöva uttalas tydligt."],
    "Vilka ovissa besked tar mest plats i tankarna?",
    ["Du verkar snabbt kunna föreställa dig det värsta utfallet.","Du kan få syn på sådant som behöver förberedas.","Även osannolika utfall kan ta tid och kraft."],
  ],
  N2: [
    "Hur nära till hands irritation och ilska ligger.",
    ["Du beskriver en hög tröskel för irritation.","Du kan behålla samtalstonen när något går snett.","En liten irritation kan vara svår för andra att upptäcka."],
    "När går en irritation över i ilska för dig?",
    ["Du tycks snabbt märka när något väcker ilska.","Reaktionen kan uppmärksamma dig på en viktig gräns.","Tonen kan bli skarpare än du tänkt."],
  ],
  N3: [
    "Hur ofta du känner dig nere och hur du trivs med dig själv.",
    ["Du känner igen dig mindre i beskrivningar av nedstämdhet.","Du kan lägga märke till när ditt vanliga stämningsläge förändras.","En ovanligt tung dag kan vara svår att sätta ord på."],
    "Vad skiljer en tung dag från en dag när du trivs med dig själv?",
    ["Du känner igen dig i flera beskrivningar av nedstämdhet eller självkritik.","Att sätta ord på en tung stund kan göra det lättare att berätta vad du behöver.","Ett tillfälligt bakslag kan färga bilden av dig själv."],
  ],
  N4: [
    "Hur bekväm du är med att ta kontakt och få uppmärksamhet.",
    ["Du beskriver mindre obehag inför social uppmärksamhet.","Du kan ta upp en fråga även när många lyssnar.","Det kan vara lätt att missa hur stort steget är för någon annan."],
    "När känns det lättast att ta kontakt med någon ny?",
    ["Du tycks känna en tröskel inför kontakt eller uppmärksamhet.","Du kan planera en lugnare väg in i ett samtal.","Ett önskat möte kan bli uppskjutet."],
  ],
  N5: [
    "Hur svårt det känns att stå emot en frestelse eller sluta i tid.",
    ["Du beskriver att du ofta kan stå emot ett sug.","Du kan hålla fast vid en gräns du valt i förväg.","Det kan vara svårt att uppskatta hur lockande något känns för en annan person."],
    "I vilket sammanhang är det lättast att hålla en gräns?",
    ["Du verkar ibland ha svårt att hejda dig när något lockar.","Om du känner igen tillfället går det att göra ett val i förväg.","Det som lockar just nu kan tränga undan en tidigare avsikt."],
  ],
  N6: [
    "Hur du upplever att du kan hantera press i stunden.",
    ["Du beskriver att du ofta kan behålla lugnet under press.","Du kan hjälpa till att sortera vad som är brådskande.","Andra kanske inte ser när din belastning växer."],
    "Vilken typ av krav gör det svårast att tänka klart?",
    ["Du tycks lätt kunna känna dig överväldigad när kraven ökar.","En tydlig reaktion kan hjälpa dig att upptäcka när kraven behöver minska.","Det kan bli svårt att välja vad som ska göras först."],
  ],
};
