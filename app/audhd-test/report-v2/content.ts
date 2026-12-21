type Translation = readonly [sv: string, nb: string];

export const dimensionContent = {
  A: { name: ["Fokus och exekutiva funktioner", "Fokus og eksekutive funksjoner"], short: ["Fokus", "Fokus"], group: "adhd" },
  B: { name: ["Impulsivitet och rastlöshet", "Impulsivitet og uro"], short: ["Rastlöshet", "Uro"], group: "adhd" },
  C: { name: ["Social kommunikation", "Sosial kommunikasjon"], short: ["Samspel", "Samspill"], group: "autism" },
  D: { name: ["Rutiner och flexibilitet", "Rutiner og fleksibilitet"], short: ["Rutiner", "Rutiner"], group: "autism" },
  E: { name: ["Sensorisk känslighet", "Sansefølsomhet"], short: ["Sensorik", "Sanser"], group: "autism" },
  F: { name: ["Maskering och kompensation", "Maskering og kompensering"], short: ["Maskering", "Maskering"], group: "context" },
  G: { name: ["Krockar mellan behov", "Motstridende behov"], short: ["Friktion", "Friksjon"], group: "context" },
  H: { name: ["Vardagspåverkan", "Påvirkning på hverdagen"], short: ["Vardag", "Hverdag"], group: "context" },
} as const;

export const itemLabels = {
  A1: ["Svårt att komma igång", "Vanskelig å komme i gang"],
  A2: ["Tappar tråden i flera steg", "Mister tråden ved flere trinn"],
  A3: ["Tankarna glider iväg", "Tankene vandrer"],
  A4: ["Glömmer eller tappar bort saker", "Glemmer eller mister ting"],
  A5: ["Underskattar tidsåtgången", "Undervurderer tidsbruken"],
  A6: ["Byter uppgift innan den är klar", "Bytter oppgave før den er ferdig"],
  A7: ["Glömmer viktiga åtaganden", "Glemmer viktige forpliktelser"],
  A8: ["Behöver listor eller påminnelser", "Trenger lister eller påminnelser"],
  B1: ["Inre rastlöshet", "Indre uro"],
  B2: ["Reagera innan du hinner tänka", "Reagere før du rekker å tenke"],
  B3: ["Söka stimulans", "Søke stimulering"],
  B4: ["Fatta spontana beslut", "Ta spontane beslutninger"],
  B5: ["Tappar intresset när nyheten avtar", "Mister interessen når nyheten avtar"],
  B6: ["Svårt att vänta på din tur", "Vanskelig å vente på tur"],
  C1: ["Osäker på nya sociala förväntningar", "Usikker på nye sosiale forventninger"],
  C2: ["Behöver tolka sociala signaler medvetet", "Må tolke sosiale signaler bevisst"],
  C3: ["Missar antydningar i stunden", "Overser antydninger der og da"],
  C4: ["Svårt med turordning i samtal", "Vanskelig å ta ordet på rett tidspunkt"],
  C5: ["Blir trött av socialt umgänge", "Blir sliten av sosialt samvær"],
  C6: ["Har lättare med tydliga budskap", "Synes tydelige beskjeder er lettere"],
  C7: ["Analysera sociala möten i efterhand", "Analysere sosiale møter i etterkant"],
  D1: ["Reagera på ändrade planer", "Reagere på endrede planer"],
  D2: ["Veta vad som ska hända", "Vite hva som skal skje"],
  D3: ["Bli uppslukad av ett intresse", "Bli oppslukt av en interesse"],
  D4: ["Föredra välbekanta sätt", "Foretrekke kjente måter"],
  D5: ["Svårt att ställa om efter avbrott", "Vanskelig å skifte spor etter avbrudd"],
  D6: ["Återkomma till välbekanta rutiner", "Vende tilbake til kjente rutiner"],
  D7: ["Bära med dig ett intresse mentalt", "Fortsette å tenke på en interesse"],
  E1: ["Ljud", "Lyd"],
  E2: ["Ljus, rörelse och visuella intryck", "Lys, bevegelse og synsinntrykk"],
  E3: ["Beröring och material", "Berøring og materialer"],
  E4: ["Lukt, smak, temperatur och andra kroppsliga intryck", "Lukt, smak, temperatur og andre kroppslige inntrykk"],
  E5: ["Många samtidiga intryck", "Mange samtidige inntrykk"],
  F1: ["Förbereda vad du ska säga", "Forberede det du skal si"],
  F2: ["Studera eller härma andra", "Observere eller herme etter andre"],
  F3: ["Hålla tillbaka uttryck", "Holde tilbake uttrykk"],
  F4: ["Anpassa dig aktivt utåt", "Tilpasse deg aktivt utad"],
  F5: ["Återhämtning efter anpassning", "Hente seg inn etter tilpasning"],
  G1: ["Rutiner och genomförande", "Rutiner og gjennomføring"],
  G2: ["Stimulans och överbelastning", "Stimulering og overbelastning"],
  G3: ["Självvald spontanitet och andras ändringar", "Selvvalgt spontanitet og andres endringer"],
  G4: ["Behov av system och underhåll", "Behov for systemer og vedlikehold"],
  G5: ["Variation och förutsägbarhet", "Variasjon og forutsigbarhet"],
  H1: ["Ansträngning i vardagsuppgifter", "Anstrengelse i hverdagsoppgaver"],
  H2: ["Påverkan i arbete och studier", "Påvirkning på jobb og studier"],
  H3: ["Problem eller missförstånd i relationer", "Problemer eller misforståelser i relasjoner"],
  H4: ["Känsloreglering vid belastning", "Følelsesregulering ved belastning"],
  H5: ["Energi för att få vardagen att fungera", "Energi til å få hverdagen til å fungere"],
  K1: ["Liknande drag i barndomen", "Lignende trekk i barndommen"],
  K2: ["Liknande mönster i olika miljöer", "Lignende mønstre i ulike miljøer"],
  K3: ["Krav i arbete eller studier", "Krav på jobb eller i studier"],
  K4: ["Relationer och socialt liv", "Relasjoner og sosialt liv"],
  K5: ["Energi till att hantera svårigheterna", "Energi til å håndtere vanskene"],
  K6: ["När svårigheterna blev tydliga", "Når vanskene ble tydelige"],
} satisfies Partial<Record<string, Translation>>;

export function itemLabel(id: string) {
  const labels: Partial<Record<string, Translation>> = itemLabels;
  return labels[id];
}

export const frictionItems = [
  { id: "G1", sides: [["Fasta rutiner", "Faste rutiner"], ["Svårt att följa dem", "Vanskelig å følge dem"]], related: ["D2", "B3"] },
  { id: "G2", sides: [["Nya intryck", "Nye inntrykk"], ["Överbelastning", "Overbelastning"]], related: ["B3", "E5"] },
  { id: "G3", sides: [["Självvald spontanitet", "Selvvalgt spontanitet"], ["Andras planändringar", "Planendringer andre gjør"]], related: ["D1", "D2"] },
  { id: "G4", sides: [["Tydliga system", "Tydelige systemer"], ["Svårt att hålla dem igång", "Vanskelig å holde dem i gang"]], related: ["A8", "A2"] },
  { id: "G5", sides: [["Variation", "Variasjon"], ["Förutsägbarhet", "Forutsigbarhet"]], related: ["B3", "D2"] },
] as const;

type Rule = {
  id: string;
  evidence: readonly [string, string, ...string[]];
  title: Translation;
  observation: Translation;
  action: Translation;
  check: Translation;
};

export const patterns: readonly Rule[] = [
  {
    id: "stimulation",
    evidence: ["G2", "B3", "E5"],
    title: ["Stimulans och intryck konkurrerar", "Stimulering og inntrykk konkurrerer"],
    observation: ["Du söker extra stimulans när det blir monotont och känner samtidigt igen överbelastning när många intryck kommer på en gång. Du har också skattat själva krocken mellan de två högt.", "Du søker ekstra stimulering når det blir ensformig og kjenner igjen overbelastning når mange inntrykk kommer på én gang. Du har også skåret høyt på selve konflikten mellom de to."],
    action: ["Prova en kort rörelsepaus under en monoton uppgift i en miljö där du kan styra ljudet. Jämför med samma typ av uppgift utan paus.", "Prøv en kort bevegelsespause under en ensformig oppgave på et sted der du kan styre lydnivået. Sammenlign med samme type oppgave uten pause."],
    check: ["Var det lättare att återgå till uppgiften, och hur mycket energi hade du kvar efteråt?", "Var det lettere å fortsette med oppgaven, og hvor mye energi hadde du igjen etterpå?"],
  },
  {
    id: "change-control",
    evidence: ["G3", "D1"],
    title: ["Vem som ändrar planen spelar roll", "Det spiller en rolle hvem som endrer planen"],
    observation: ["Du känner igen stress vid oväntade förändringar och skattar krocken mellan självvald spontanitet och ändringar som andra gör högt.", "Du kjenner igjen stress ved uventede endringer og skårer høyt på konflikten mellom selvvalgt spontanitet og endringer andre gjør."],
    action: ["När en gemensam plan ändras, be att få välja mellan två tydliga alternativ. Bestäm först vad som behöver ligga fast.", "Når en felles plan endres, be om å velge mellom to tydelige alternativer. Avklar først hva som må ligge fast."],
    check: ["Blev det lättare att ställa om när du kunde påverka nästa steg?", "Ble det lettere å omstille deg da du kunne påvirke neste steg?"],
  },
  {
    id: "system-effort",
    evidence: ["G4", "A8", "A2"],
    title: ["Strukturen hjälper och kräver underhåll", "Struktur hjelper og krever vedlikehold"],
    observation: ["Du beskriver behov av listor eller påminnelser, svårigheter att hålla reda på flera steg och en krock mellan att vilja ha fungerande system och att hålla dem igång.", "Du beskriver behov for lister eller påminnelser, vansker med å holde oversikt over flere trinn og en konflikt mellom å ønske systemer og å holde dem i gang."],
    action: ["Välj en återkommande uppgift och håll checklistan till högst tre synliga steg på ett enda ställe. Lägg påminnelsen där du faktiskt ska göra uppgiften.", "Velg en tilbakevendende oppgave og hold sjekklisten til høyst tre synlige trinn på ett sted. Legg påminnelsen der du faktisk skal gjøre oppgaven."],
    check: ["Använde du listan även nästa gång, utan att behöva organisera om den?", "Brukte du listen neste gang også, uten å måtte organisere den på nytt?"],
  },
  {
    id: "predictable-variation",
    evidence: ["G5", "B3", "D2"],
    title: ["Du vill ha både variation och framförhållning", "Du vil ha både variasjon og forutsigbarhet"],
    observation: ["Du vill ofta veta i förväg hur något går till, söker samtidigt stimulans och känner tydligt igen den kombinationen som en krock.", "Du vil ofte vite på forhånd hvordan noe foregår, søker samtidig stimulering og kjenner tydelig igjen kombinasjonen som en konflikt."],
    action: ["Behåll en fast starttid. Bestäm i förväg två sätt att utföra uppgiften och välj mellan dem när du börjar.", "Behold en fast starttid. Bestem på forhånd to måter å gjøre oppgaven på, og velg mellom dem når du starter."],
    check: ["Kändes starten förutsägbar samtidigt som du ville fortsätta?", "Føltes starten forutsigbar samtidig som du hadde lyst til å fortsette?"],
  },
  {
    id: "effort-afterward",
    evidence: ["F4", "F5"],
    title: ["Aktiv anpassning följs av behov av återhämtning", "Aktiv tilpasning følges av behov for å hente seg inn"],
    observation: ["Du beskriver både hur du medvetet följer ditt beteende i sociala situationer och att du ofta behöver återhämta dig efter att ha anpassat dig länge.", "Du beskriver både at du følger aktivt med på egen oppførsel sosialt og at du ofte trenger tid til å hente deg inn etter langvarig tilpasning."],
    action: ["Lämna tio minuter obokade efter ett socialt sammanhang som brukar kräva aktiv anpassning. Välj själv om stunden ska vara tyst eller mer rörlig.", "La ti minutter stå åpne etter en sosial situasjon som vanligvis krever aktiv tilpasning. Velg selv om du ønsker ro eller litt bevegelse."],
    check: ["Fanns det mer energi kvar till nästa aktivitet?", "Hadde du mer energi igjen til neste aktivitet?"],
  },
  {
    id: "start-and-steps",
    evidence: ["A1", "A2"],
    title: ["Både starten och de många stegen tar plats", "Både starten og de mange trinnene tar plass"],
    observation: ["Du skattar både svårigheter att komma igång och att tappa tråden i uppgifter med flera steg högt.", "Du skårer høyt både på vansker med å komme i gang og å miste tråden i oppgaver med flere trinn."],
    action: ["Skriv ett synligt första steg och vilket steg som följer. Ställ en femminuterstimer för att prova starten på en återkommande uppgift.", "Skriv ned et synlig første trinn og hvilket trinn som kommer etter. Sett en femminutters timer for å prøve starten på en tilbakevendende oppgave."],
    check: ["Kom du igång snabbare, och gick det lättare att hitta tillbaka efter ett avbrott?", "Kom du raskere i gang, og var det lettere å finne tilbake etter et avbrudd?"],
  },
  {
    id: "sound-load",
    evidence: ["E1", "E5"],
    title: ["Ljud är ett konkret område att undersöka", "Lyd er et konkret område å undersøke"],
    observation: ["Du skattar både störande ljud och många samtidiga intryck högt. Frågorna visar två upplevelser i dina svar.", "Du skårer høyt både på forstyrrende lyd og mange samtidige inntrykk. Spørsmålene viser to opplevelser i svarene dine."],
    action: ["Pröva en tystare tid eller plats för en återkommande energikrävande aktivitet. Behåll resten av upplägget så likt som möjligt.", "Prøv et roligere tidspunkt eller sted for en tilbakevendende aktivitet som krever energi. Hold resten av opplegget så likt som mulig."],
    check: ["Hur länge orkade du vara kvar, och hur mycket återhämtning behövde du?", "Hvor lenge orket du å bli, og hvor mye tid trengte du for å hente deg inn?"],
  },
  {
    id: "communication",
    evidence: ["C2", "C6"],
    title: ["Tydliga besked kan spara tolkningsarbete", "Tydelige beskjeder kan spare tolkningsarbeid"],
    observation: ["Du rapporterar att du ofta tolkar sociala signaler medvetet och att det går lättare när andra säger exakt vad de menar.", "Du rapporterer at du ofte tolker sosiale signaler bevisst, og at det går lettere når andre sier akkurat hva de mener."],
    action: ["Be om en skriftlig sammanfattning eller ett konkret exempel i ett sammanhang där förväntningar ofta är otydliga.", "Be om en skriftlig oppsummering eller et konkret eksempel i en situasjon der forventningene ofte er uklare."],
    check: ["Behövde du ägna mindre tid åt att tolka situationen efteråt?", "Brukte du mindre tid på å tolke situasjonen etterpå?"],
  },
];

export const directStrategies = [
  {
    id: "G1", title: ["Gör rutinen lättare att återuppta", "Gjør rutinen lettere å ta opp igjen"],
    action: ["Välj en fast hållpunkt i en rutin som är svår att följa. Planera hur du börjar om efter en missad gång.", "Velg ett fast holdepunkt i en rutine som er vanskelig å følge. Planlegg hvordan du begynner igjen etter at du har hoppet over den."],
    check: ["Var det lättare att återuppta rutinen utan att planera om hela upplägget?", "Var det lettere å ta opp igjen rutinen uten å måtte planlegge alt på nytt?"],
  },
  {
    id: "A1", title: ["Testa ett synligt startsteg", "Prøv et synlig starttrinn"],
    action: ["Skriv det första konkreta steget för en uppgift du brukar ha svårt att börja med. Testa att göra enbart det steget.", "Skriv ned det første konkrete trinnet i en oppgave du vanligvis strever med å begynne på. Prøv å bare gjøre det trinnet."],
    check: ["Minskade tiden fram till att du faktiskt började?", "Tok det kortere tid før du faktisk kom i gang?"],
  },
  {
    id: "F5", title: ["Planera plats för återhämtning", "Gjør plass til å hente seg inn"],
    action: ["Avsätt en kort stund efter ett sammanhang där du ofta behöver anpassa dig. Prova vad som hjälper dig att landa.", "Sett av litt tid etter en situasjon der du ofte må tilpasse deg. Prøv hva som hjelper deg å hente deg inn."],
    check: ["Hade du mer energi kvar till nästa aktivitet?", "Hadde du mer energi igjen til neste aktivitet?"],
  },
  {
    id: "E3", title: ["Pröva en förändring i material eller beröring", "Prøv en endring i materiale eller berøring"],
    action: ["Välj ett plagg eller ett material du möter ofta. Prova en annan variant i samma situation för att jämföra hur det känns över tid.", "Velg et plagg eller materiale du møter ofte. Prøv en annen variant i samme situasjon for å sammenligne hvordan det kjennes over tid."],
    check: ["Behövde du ägna mindre uppmärksamhet åt obehaget?", "Måtte du bruke mindre oppmerksomhet på ubehaget?"],
  },
] as const;
