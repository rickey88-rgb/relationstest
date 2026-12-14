import type { Facet } from "./bank";
type Application=[title:string,body:string];
export const strengths:Record<Exclude<Facet,"O6">,[Application,Application]>={
  E1: [
    ["Ge en ny bekantskap tid","Låt samtalet fortsätta nästa gång. Att minnas en detalj kan betyda mer än hur mycket du berättar direkt."],
    ["Öppna ett samtal","Vid en första träff kan du använda din sociala trygghet för att hälsa på den som står ensam."],
  ],
  E2: [
    ["Ge plats åt ett längre samtal","En mindre grupp kan göra det lättare att hinna ställa en följdfråga innan ämnet byts."],
    ["Knyt ihop en grupp","På en större träff kan du presentera två personer som du tror har något gemensamt."],
  ],
  E3: [
    ["Lyssna innan du väljer","Låt de första förslagen komma från andra och visa sedan vilket gemensamt problem du hör."],
    ["Sätt en riktning","När alla väntar på att någon ska börja kan du föreslå vad ni ska ha kommit fram till när ni skiljs åt."],
  ],
  E4: [
    ["Skapa arbetsro","En lugnare rytm kan passa när du behöver stanna kvar i en uppgift genom flera svåra moment."],
    ["Få fart på flera små uppgifter","Välj ett tillfälle med hög energi för de ärenden som annars lätt blir liggande mellan större åtaganden."],
  ],
  E5: [
    ["Värna stabiliteten","När en grupp vill prova något nytt kan du hjälpa till att välja en väg tillbaka om det inte fungerar."],
    ["Ta första försöket","Din lust till spänning kan komma till användning när ett utfall är osäkert men följderna är små."],
  ],
  E6: [
    ["Uppmärksamma små framsteg","Du kan göra uppskattning tydlig genom att nämna exakt vad som blev bättre även om du sällan visar stark glädje."],
    ["Visa vad som fungerar","Din glädje kan bli användbar återkoppling om du säger vilken handling som gjorde dig glad."],
  ],
  O1: [
    ["Gör en idé synlig","Be om att få se ett skissförslag. Det ger dig något konkret att reagera på när gruppen spånar."],
    ["Föreställ dig flera utfall","Innan ni bestämmer er kan du beskriva två olika sätt som samma plan skulle kunna sluta på."],
  ],
  O2: [
    ["Sätt ord på funktionen","Vid ett formval kan du bidra med frågan om vad den som ska använda föremålet behöver kunna göra."],
    ["Fånga en detalj","Använd ett färgval eller ett bildexempel för att visa vilken känsla du vill att en plats ska förmedla."],
  ],
  O3: [
    ["Håll isär händelser och tolkningar","Att börja med vad som faktiskt sades kan ge rum åt den andra att själv berätta vad den kände."],
    ["Upptäck en förskjutning i samtalet","När du märker att du reagerar starkt kan du stanna upp och fråga om fler uppfattade det som hände på samma sätt."],
  ],
  O4: [
    ["Bevara det som fungerar","När en förändring diskuteras kan du hjälpa gruppen att namnge det i den gamla rutinen som fortfarande gör nytta."],
    ["Variera metoden","Du kan få ut mycket av att byta tillvägagångssätt i en uppgift där själva målet är givet."],
  ],
  O5: [
    ["Begär ett användbart exempel","Be den som föreslår en idé visa hur den skulle förändra nästa vardagliga beslut."],
    ["Undersök en princip","Ett intresse för teori kan hjälpa dig att förklara varför samma lösning fungerar i ett fall men faller i ett annat."],
  ],
  C1: [
    ["Gör osäkerhet användbar","Genom att visa ett tidigt försök kan du få information om vilken del som faktiskt behöver hjälp."],
    ["Ta ansvar för avslutet","När en uppgift närmar sig slutet kan du använda tilltron till din förmåga för att föreslå ett tydligt sista steg."],
  ],
  C2: [
    ["Håll arbetet synligt","Med materialet framme kan du markera det som fortfarande är på gång och återvända direkt till det."],
    ["Förenkla överlämningen","När saker har sin plats blir det lättare att visa en annan person hur arbetet ska tas vidare."],
  ],
  C3: [
    ["Ompröva en överenskommelse","När en gammal regel inte längre fungerar kan du ta initiativ till att ni tillsammans ser över den."],
    ["Gör ett löfte konkret","Det kan vara värdefullt att du tar hand om den del där någon annan är beroende av en tydlig leverans."],
  ],
  C4: [
    ["Avgränsa insatsen","När nästa steg bara kräver en skiss kan du visa hur lite som faktiskt behövs för att gå vidare."],
    ["Förfina det som ska hålla","Den extra insatsen gör mest nytta på en detalj som många kommer att använda flera gånger."],
  ],
  C5: [
    ["Sänk starttröskeln","Använd din erfarenhet av att fastna i starten för att hitta det minsta moment som går att testa direkt."],
    ["Gör om en avsikt till en vana","När du vet vad som behöver upprepas kan du ge det en bestämd plats i veckan."],
  ],
  C6: [
    ["Fatta små beslut i stunden","Du kan skapa rörelse genom att välja ett enkelt nästa steg så länge valet är lätt att ändra."],
    ["Tänk ett steg längre","Innan du säger ja kan du följa beslutet framåt och se vilka fler åtaganden det för med sig."],
  ],
  A1: [
    ["Klargör villkoren","När ett förslag kräver tillit kan din försiktighet hjälpa er att tala om vad ni båda behöver se först."],
    ["Ge förtroende tidigt","Du kan ge en ny samarbetspartner handlingsutrymme genom att lämna över en tydligt avgränsad uppgift."],
  ],
  A2: [
    ["Synliggör intressen","Att tala om vad du själv hoppas få ut av en överenskommelse kan göra förhandlingen tydligare för båda."],
    ["Visa hur ett val gjordes","Genom att beskriva vilka alternativ du avstod från kan du göra det lättare att förstå din avsikt."],
  ],
  A3: [
    ["Skydda tid för egna åtaganden","När du avgränsar vad du kan göra för andra finns utrymme för sådant du redan har tagit ansvar för."],
    ["Ge praktiskt stöd","Ett konkret erbjudande om en liten insats kan avlasta någon som har svårt att själv formulera en begäran."],
  ],
  A4: [
    ["Sätt ord på en motsättning","Om du märker att du är på väg att gå till motangrepp kan du använda signalen för att ringa in vad ni är oense om."],
    ["Håll samtalet öppet","Att avstå från att ge igen kan ge er båda tid att hitta en punkt där ni vill samma sak."],
  ],
  A5: [
    ["Beskriv ditt bidrag","När roller fördelas kan du ge exempel på vad du gjort bra och vad andra därför kan be dig om."],
    ["Ge erkännande","När ni summerar ett gemensamt arbete kan du uppmärksamma en insats som annars lätt hamnar i skymundan."],
  ],
  A6: [
    ["Fråga efter behov","Du kan starta med ett konkret erbjudande och låta den andra själv beskriva vilken hjälp som passar."],
    ["Ta in den berördas perspektiv","När ni väger två möjligheter mot varandra kan du fråga vem som behöver mest stöd vid varje utfall."],
  ],
  N1: [
    ["Håll fokus på nästa handling","När ett besked dröjer kan din begränsade oro ge dig utrymme att fortsätta med det du råder över."],
    ["Gör en farhåga konkret","En oro som återkommer kan hjälpa dig att hitta den fråga som är viktigast att få svar på före start."],
  ],
  N2: [
    ["Låt samtalet få tid","En hög tröskel för irritation kan göra det lättare att lyssna en stund till när någon uttrycker sig klumpigt."],
    ["Lägg märke till en gräns","När irritationen kommer snabbt kan den hjälpa dig att upptäcka vad som behöver förtydligas i en överenskommelse."],
  ],
  N3: [
    ["Känn igen en förändring","När nedstämdhet är ovanlig för dig kan en skillnad från hur du brukar må vara värd att lägga märke till."],
    ["Beskriv vad som känns tungt","Att du känner igen en svår sinnesstämning kan vara en utgångspunkt för att be om sällskap eller avlastning."],
  ],
  N4: [
    ["Ta en första kontakt","Om du känner dig bekväm med uppmärksamhet kan du erbjuda dig att ställa en fråga som flera i gruppen har."],
    ["Förbered en väg in","När du vet att ett nytt sällskap kan kännas svårt kan du i förväg välja en person att börja prata med."],
  ],
  N5: [
    ["Håll fast vid ett tidigare val","Din upplevelse av att kunna stå emot ett sug kan hjälpa dig att vänta med ett spontant val tills du vet vad det innebär."],
    ["Identifiera beslutstillfället","Om du ser när det brukar bli svårt att hålla igen kan du flytta ett beslut till en lugnare stund."],
  ],
  N6: [
    ["Sortera krav i stunden","När flera behöver besked samtidigt kan ditt lugn ge dig utrymme att fråga vad som faktiskt är mest brådskande."],
    ["Upptäck överbelastning","När kraven börjar kännas övermäktiga kan du använda den signalen för att be om en tydlig prioritering."],
  ],
};
