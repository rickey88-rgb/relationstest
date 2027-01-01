export type KnowledgeLink = { href: string; label: string };
export type KnowledgeItem = { label: string; body: string };
export type KnowledgeSection = {
  title: string;
  paragraphs?: string[];
  items?: KnowledgeItem[];
  bullets?: string[];
  links?: KnowledgeLink[];
};
export type KnowledgeGuide = {
  published?: string;
  modified?: string;
  route: `/${string}`;
  title: string;
  description: string;
  h1: string;
  intro: string;
  breadcrumb: string;
  sections: KnowledgeSection[];
  related: KnowledgeLink[];
  sources: KnowledgeLink[];
};

export const research = {
  johnson: { href: "https://doi.org/10.1016/j.jrp.2014.05.003", label: "Johnson (2014) – utvecklingen och undersökningen av IPIP-NEO-120" },
  goldberg: { href: "https://projects.ori.org/lrg/PDFs_papers/Goldberg.Big-Five-Markers-Psych.Assess.1992.pdf", label: "Goldberg (1992) – forskning om mätning av femfaktormodellen" },
  facets: { href: "https://ipip.ori.org/30FacetNEO-PI-RItems.htm", label: "International Personality Item Pool – originalets 30 fasetter" },
  ipip: { href: "https://www.ipip.ori.org/", label: "International Personality Item Pool (IPIP) – den öppna itembanken" },
  scoring: { href: "https://ipip.ori.org/newScoringInstructions.htm", label: "IPIP – instruktioner för poängsättning" },
  interpretation: { href: "https://www.ipip.ori.org/InterpretingIndividualIPIPScaleScores.htm", label: "IPIP – tolkning av individuella skalresultat" },
  fleeson: { href: "https://doi.org/10.1037/0022-3514.80.6.1011", label: "Fleeson (2001) – variation i personlighetsrelaterat vardagsbeteende" },
  soto: { href: "https://doi.org/10.1037/pspp0000096", label: "Soto och John (2017) – BFI-2 och dess modell med 15 fasetter" },
  roberts: { href: "https://doi.org/10.1037/0033-2909.132.1.1", label: "Roberts, Walton och Viechtbauer (2006) – personlighetsförändring över livet" },
  ki: { href: "https://ki.se/forskning/popularvetenskap-och-dialog/popularvetenskapliga-teman/tema-relationer-identitet-och-sexualitet/nyfiken-pa-personlighet", label: "Karolinska Institutet – svensk forskningsintroduktion om personlighet" },
} satisfies Record<string, KnowledgeLink>;

export const knowledgeLinks = {
  persona: { href: "/persona", label: "Persona – personlighetstest på svenska" },
  bigFive: { href: "/big-five", label: "Big Five och femfaktormodellen" },
  extraversion: { href: "/big-five/extraversion", label: "Extraversion och introversion" },
  neuroticism: { href: "/big-five/neuroticism", label: "Neuroticism och emotionell reaktivitet" },
  oppenhet: { href: "/big-five/oppenhet", label: "Öppenhet för erfarenheter" },
  vanlighet: { href: "/big-five/vanlighet", label: "Vänlighet och tillmötesgående" },
  samvetsgrannhet: { href: "/big-five/samvetsgrannhet", label: "Samvetsgrannhet och självdisciplin" },
  fasetter: { href: "/big-five/fasetter", label: "Big Fives 30 personlighetsfasetter" },
  tolkning: { href: "/big-five/tolka-resultat", label: "Så tolkar du ditt personlighetsresultat" },
  metodik: { href: "/persona-metodik", label: "Personas metodik och begränsningar" },
} satisfies Record<string, KnowledgeLink>;

export const dimensionLinks = [knowledgeLinks.extraversion, knowledgeLinks.neuroticism, knowledgeLinks.oppenhet, knowledgeLinks.vanlighet, knowledgeLinks.samvetsgrannhet];

export type FacetGuide = { name: string; code: string; summary: string; levels: string };
type Factor = {
  slug: string;
  title: string;
  description: string;
  h1: string;
  breadcrumb: string;
  intro: string;
  definition: KnowledgeSection;
  facets: FacetGuide[];
  sections: KnowledgeSection[];
  related: KnowledgeLink[];
};

export const factors = [
  {
    slug: "extraversion",
    title: "Extraversion och introversion – Big Five och sex fasetter",
    description: "Vad betyder extraversion och introversion? Läs om social värme, sällskaplighet, ledarskap, energi och hur draget märks i vardagen och på jobbet.",
    h1: "Extraversion och introversion",
    breadcrumb: "Extraversion",
    intro: "Extraversion, ibland stavat extroversion, beskriver hur gärna du söker kontakt, aktivitet, stimulans och positiva upplevelser. Introversion beskriver den lägre änden av samma skala. De flesta vardagssituationer går att förstå med fler nyanser än att någon är utåtriktad eller inåtvänd.",
    definition: { title: "Vad betyder det att vara introvert eller extrovert?", paragraphs: ["En mer extravert person kan gärna prata för att tänka, ta initiativ och söka sig till sammanhang med mycket aktivitet. En mer introvert person kan trivas med färre samtidiga kontakter, en lugnare arbetsrytm eller längre samtal med en eller två människor. Ordet ambivert används ibland när båda sidor känns igen eller värdet ligger närmare mitten.", "Extraversion omfattar även aktivitet och positiva känslor. Social skicklighet, trygghet och intresse för människor varierar samtidigt. En person kan vara mycket varm i enskilda samtal, men sällan vilja vara med i stora grupper. En annan kan tycka om grupper och ändå vara orolig för hur andra uppfattar personen. Johnsons IPIP-NEO-120 delar in dimensionen i sex fasetter."] },
    facets: [
      { code: "E1", name: "Social värme", summary: "Benägenheten att närma sig andra och uttrycka vänlig, personlig kontakt.", levels: "En högre nivå kan märkas genom att du snabbt inleder samtal och gör dig tillgänglig. En lägre kan innebära att du tar kontakt mer selektivt eller visar uppskattning när du har lärt känna personen." },
      { code: "E2", name: "Sällskaplighet", summary: "Hur gärna du söker gemenskap och situationer med flera människor.", levels: "Högre sällskaplighet kan innebära att du föredrar gruppaktiviteter. Vid en lägre nivå kanske du uppskattar ett fåtal nära kontakter och mer egen tid. Båda kan rymma behov av närhet." },
      { code: "E3", name: "Att ta ledningen", summary: "Benägenhet att ta ordet, påverka riktningen och samordna andra.", levels: "En högre nivå kan synas i att du spontant driver ett samtal framåt. En lägre kan synas i att du lyssnar längre eller föredrar ansvar bakom kulisserna. Det säger inte hur kompetent eller respektfull en ledare är." },
      { code: "E4", name: "Aktivitetsnivå", summary: "Hur högt tempo och hur mycket pågående aktivitet du brukar söka.", levels: "En högre nivå kan ge lust till en full kalender. En lägre kan innebära att du föredrar färre byten och mer marginal mellan aktiviteter; den utesluter varken engagemang eller arbetsförmåga." },
      { code: "E5", name: "Spänningssökande", summary: "Dragning till stimulerande aktiviteter och intensiva upplevelser.", levels: "En högre nivå kan märkas i lust att prova energiska fritidsaktiviteter. En lägre kan göra att lugna, förutsägbara upplevelser lockar mer. Hur du bedömer risker påverkas också av annan kunskap och erfarenhet." },
      { code: "E6", name: "Glädje", summary: "Hur naturligt och ofta du brukar uttrycka positiva känslor och entusiasm.", levels: "En högre nivå kan märkas i synlig munterhet. En lägre kan innebära att glädje uttrycks mer återhållsamt. Ett fasettsvar är inget mått på livets värde eller på psykisk hälsa." },
    ],
    sections: [
      { title: "Extraversion i vardagen och nära relationer", paragraphs: ["Tänk på en helg som båda partner vill använda för att återhämta sig. Den ena bokar gärna middag med vänner. Den andra vill först ha en fri eftermiddag och sedan välja om ett socialt tillfälle passar. Ingenderas önskan behöver säga något om kärlek eller engagemang. Ett tydligt samtal om mängden umgänge, återhämtningen efteråt och vilka aktiviteter ni faktiskt uppskattar kan göra skillnaden lättare att hantera.", "Social värme och sällskaplighet kan också skilja sig åt. En varm person med låg sällskaplighet kan vara en närvarande vän som sällan föreslår stora sammankomster. Den som vill ta ledningen kan samtidigt behöva fråga innan ett gemensamt förslag blir ett beslut."] },
      { title: "På jobbet – initiativ och utrymme för eftertanke", paragraphs: ["I ett arbetsmöte kan en person gärna formulera halvfärdiga idéer högt. En annan bidrar helst när hen hunnit läsa underlaget. Båda arbetsstilarna kan vara användbara. Prova att skicka ut frågorna före mötet, ge en kort individuell tänkestund och låta var och en kommentera innan gruppen väljer riktning.", "Hög aktivitet kan underlätta när det finns många kontakter, men ett högt tempo kan också tränga undan återhämtning. Lugn och eftertanke kan ge utrymme för genomarbetade bidrag, samtidigt som de egna idéerna behöver en kanal så att andra får upp ögonen för dem."] },
      { title: "Läs din profil som flera nivåer", paragraphs: ["Fråga dig vilken av de sex fasetterna som faktiskt förklarar en återkommande situation. Vill du öka mängden socialt umgänge, få lättare att ta ordet eller hitta mer lust i en aktivitet? Det kan vara helt olika mål. Forskningsstudier av vardagsbeteende, exempelvis Fleeson (2001), visar att samma person varierar mellan situationer. Ge dina egna observationer utrymme och betrakta skalresultatet som en sammanfattning."] },
    ],
    related: [knowledgeLinks.vanlighet, knowledgeLinks.neuroticism, knowledgeLinks.tolkning],
  },
  {
    slug: "neuroticism",
    title: "Neuroticism och emotionell stabilitet – Big Five",
    description: "Förstå neuroticism, emotionell reaktivitet och känslomässig stabilitet. Sex fasetter, reaktioner på osäkerhet och exempel från relationer och arbete.",
    h1: "Neuroticism och emotionell stabilitet",
    breadcrumb: "Emotionell reaktivitet",
    intro: "Neuroticism handlar om hur benägen du är att uppleva oro, irritation, nedstämdhet, osäkerhet och andra obehagliga känslor. I Persona kallas dimensionen Emotionell reaktivitet. Känslomässig eller emotionell stabilitet brukar beskriva den motsatta änden av skalan.",
    definition: { title: "Vad mäter emotionell reaktivitet?", paragraphs: ["Personer som skattar högre kan reagera snabbt på osäkerhet, kritik eller tidspress; personer som skattar lägre kan oftare uppleva att sådana händelser är hanterbara. Det säger något om återkommande känsloreaktioner. Det avgör varken om en reaktion är rimlig eller om en situation faktiskt är farlig.", "Neuroticism är en etablerad term i femfaktormodellen, även om ordet kan låta värderande. Ett högre Persona-värde betyder mer uppgiven reaktivitet, eftersom riktningen från originalet har bevarats. Det är ingen ångestdiagnos, och en lägre nivå innebär inte att du är mer värdefull, mår bra eller klarar all belastning."] },
    facets: [
      { code: "N1", name: "Oro", summary: "Tendensen att bekymra sig för sådant som kan hända.", levels: "En högre nivå kan märkas i många tänkbara följdproblem före ett besked. En lägre kan innebära att du lättare avvaktar tills mer information finns. Verkliga risker behöver bedömas separat." },
      { code: "N2", name: "Ilska", summary: "Hur lätt irritation och ilska brukar väckas.", levels: "Vid en högre nivå kan frustrationen komma snabbt vid ett hinder. Vid en lägre kan det krävas mer innan du känner dig upprörd. Känslan ger aldrig rätt att hota, kränka eller skada en annan person." },
      { code: "N3", name: "Nedstämdhet", summary: "Benägenhet att uppleva lågt stämningsläge och negativa känslor inför sig själv.", levels: "En högre nivå kan innebära att motgångar ofta följs av en tung känsla. En lägre nivå kan innebära att nedstämdhet förekommer mer sällan i dina svar. Fasetten kan inte fastställa eller utesluta depression." },
      { code: "N4", name: "Social osäkerhet", summary: "Obehag inför att bli uppmärksammad och bedömd av andra.", levels: "Vid en högre nivå kan det kännas svårt att ta kontakt i en ny grupp. Vid en lägre kan uppmärksamheten vara lättare att hantera. Social osäkerhet och låg extraversion är skilda saker." },
      { code: "N5", name: "Impulser", summary: "Hur svårt det upplevs att hålla igen när något lockar i stunden.", levels: "En högre nivå kan märkas genom att du lättare tar mer av något du tycker om. En lägre kan innebära att du oftare stannar vid en avsedd gräns. Fasetten beskriver en specifik benägenhet och ersätter ingen bedömning av impulskontroll." },
      { code: "N6", name: "Känslighet för press", summary: "Hur lätt du känner dig överväldigad när kraven blir svåra att hantera.", levels: "En högre nivå kan göra att flera samtidiga krav snabbt upplevs svåra att överblicka. En lägre kan märkas som ett större upplevt lugn under press. Belastning, resurser och stöd avgör också hur en situation fungerar." },
    ],
    sections: [
      { title: "När ovisshet påverkar vardagen och relationen", paragraphs: ["Ett meddelande blir obesvarat under eftermiddagen. En person kan direkt börja undra om något har hänt; en annan fortsätter som vanligt tills ett svar kommer. Båda kan bry sig lika mycket om relationen. Försök skilja iakttagelsen (inget svar än) från tolkningen, och uttryck vilket besked eller vilken konkret överenskommelse som skulle hjälpa dig.", "Oro kan uppmärksamma ett möjligt problem, medan förutsägelser om det värsta ibland tar energi utan ny information. Ett lugnare förhållningssätt kan skapa handlingsutrymme, men det kan även innebära att andras obehag behöver efterfrågas mer aktivt. Bedöm alltid återkommande respektlöshet eller hot utifrån faktiska beteenden, oberoende av någon persons känslighet."] },
      { title: "På arbetet – känslighet och stöd när kraven ökar", paragraphs: ["När flera uppgifter har samma deadline kan starka reaktioner göra det svårare att välja första steg. Pröva att be om en tydlig prioritering, beskriva vad som behöver bli klart och planera ett sätt att pausa. Den som oftare förblir lugn kan vara ett stöd genom att strukturera situationen, men behöver också lyssna på vilka krav som faktiskt är för höga.", "Om du reagerar olika på enskilda fasetter kan det förklara varför du känner liten oro i förväg men blir överväldigad mitt i ett händelseförlopp. Jämför situationer med olika mängd stöd. Om nedstämdhet, oro eller andra svårigheter påverkar vardagen kan vårdcentralen bedöma vad som behövs; nätprofilen kan inte göra det."] },
      { title: "Emotionell reaktivitet och andra drag", paragraphs: ["En person kan vara både socialt initiativrik och självkritisk. En annan kan ha starka känsloupplevelser inom öppenhet samtidigt som oro tar liten plats. Gemensamma värden på en övergripande dimension ger heller ingen garanti för samma fasettprofil. Titta på konkreta situationer och flera skalor tillsammans."] },
    ],
    related: [knowledgeLinks.extraversion, knowledgeLinks.oppenhet, { href: "/fysisk-angest", label: "Fysisk ångest och kroppsliga reaktioner" }, knowledgeLinks.tolkning],
  },
  {
    slug: "oppenhet",
    title: "Öppenhet för erfarenheter – Big Five, fantasi och nyfikenhet",
    description: "Vad betyder öppenhet i femfaktormodellen? Förstå fantasi, konstintresse, känsloupplevelser, variation, idéer och värderingar med vardagsexempel.",
    h1: "Öppenhet för erfarenheter i Big Five",
    breadcrumb: "Öppenhet",
    intro: "Öppenhet för erfarenheter beskriver hur gärna du utforskar nya idéer, intryck, perspektiv och sätt att göra saker. I Persona heter dimensionen Öppenhet. Hög och låg öppenhet kan uttryckas på många sätt; det betyder exempelvis inte att någon automatiskt är mer intelligent eller mer vänlig.",
    definition: { title: "Vad innebär hög och låg öppenhet?", paragraphs: ["Någon som skattar högre inom öppenhet kan lockas av att föreställa sig alternativa lösningar, lyssna på musik på ett uppmärksamt sätt eller prova en ny rutin. Någon som skattar lägre kan föredra att bygga vidare på erfarenhet, välbekanta metoder och uppgifter med ett tydligt praktiskt mål.", "En person kan älska konst och berättelser men samtidigt vilja ha samma ordning på sin arbetsplats. En annan kan uppskatta praktiska experiment utan något intresse för abstrakta diskussioner. Modellen får större nyans när man tittar på vilka delar av öppenhet som faktiskt tar plats."] },
    facets: [
      { code: "O1", name: "Fantasi", summary: "Benägenhet att använda föreställningsförmåga och tänka bortom det omedelbart konkreta.", levels: "Högre värden kan märkas i många föreställda möjligheter. Lägre kan märkas som ett mer direkt fokus på det som är observerbart här och nu." },
      { code: "O2", name: "Konstintresse", summary: "Intresse för estetiska uttryck och att uppmärksamma skönhet i omgivningen.", levels: "En högre nivå kan skapa lust att fördjupa sig i musik, litteratur eller form. En lägre kan innebära att estetiska uttryck har mindre plats bland personens intressen; praktiska och kreativa förmågor kan ändå vara väl utvecklade." },
      { code: "O3", name: "Känsloupplevelser", summary: "Hur starkt du uppmärksammar och engagerar dig i känslor som en del av erfarenheten.", levels: "En högre nivå kan innebära att du gärna utforskar känslomässiga nyanser. En lägre kan innebära att du oftare orienterar dig med konkreta iakttagelser. Detta är inte samma fasett som oro eller emotionell reaktivitet." },
      { code: "O4", name: "Öppenhet för variation", summary: "Lust att pröva variation och förändra välbekanta rutiner.", levels: "Högre nivåer kan märkas i att du gärna testar en alternativ väg även när den gamla fungerar. Lägre kan märkas i att du hellre förfinar en beprövad metod och värderar kontinuitet." },
      { code: "O5", name: "Intresse för idéer", summary: "Intresse för tankearbete, abstrakta frågor och teoretiska perspektiv.", levels: "En högre nivå kan synas i att du gärna diskuterar hur olika idéer hänger ihop. En lägre kan synas i att du hellre lär dig genom praktiska exempel. Självskattat idéintresse är inte ett IQ-estimat." },
      { code: "O6", name: "Värderingar", summary: "Originalets fasett Liberalism innehåller frågor om värderingar, moral och politik som är beroende av kulturellt sammanhang.", levels: "Det högre eller lägre värdet följer originalnyckelns riktning och har begränsad individuell tolkbarhet. Persona använder fasetten vid uträkningen av öppenhet men ger inga personliga råd utifrån den och drar inga slutsatser om partitillhörighet, moral eller samhällssyn." },
    ],
    sections: [
      { title: "När nyfikenhet och kontinuitet möts i relationer", paragraphs: ["Två personer planerar en resa. Den ena ser glädjen i att kunna ändra plan när något oväntat dyker upp. Den andra vill veta var de ska sova och hur transporten fungerar. Båda kan bidra till ett bra gemensamt upplägg genom att göra några saker förutsägbara och lämna andra öppna för val längs vägen.", "Öppenhet för idéer innebär också att fundera på andra perspektiv, men att vilja lyssna och visa hänsyn berör flera drag. En hög grad av öppenhet garanterar inte att du förstår partnerns behov. När rutiner är viktiga av andra skäl, som stress eller sensorisk belastning, kan det behövas konkreta anpassningar oavsett personlighetsresultat."] },
      { title: "Arbetsliv – utveckling och genomförbarhet", paragraphs: ["I ett projekt kan en kollega hitta flera nya koncept medan en annan ser vad som går att genomföra med befintliga resurser. Det finns en styrka i att avsätta tid för både idéutforskning och beslut om nästa steg. Om du ofta öppnar nya spår kan du skriva upp alternativen och välja ett avgränsat försök. Om du trivs bäst med beprövade sätt kan du börja med en liten förändring som går att utvärdera.", "Ett exempel är att byta verktyg eller arbetsmetod först i ett mindre pilotprojekt. Då får nyfikna idéer ett utrymme samtidigt som den som föredrar stabilitet kan se vad som fungerar. Faktisk kompetens, arbetsmiljö och förkunskaper behöver vägas in; ett personlighetsvärde avgör inte vilken roll någon ska ha."] },
      { title: "Fördjupa dig utan att övervärdera värderingsfasetten", paragraphs: ["Johnson (2014) redovisar att O6 hade särskilda innehållsproblem när den engelska kortversionen utvecklades. Svensk kulturell överförbarhet behöver granskas separat. I en egen profil kan det därför vara mer meningsfullt att reflektera över konkreta erfarenheter i exempelvis fantasi, variation och idéintresse än att sätta en etikett på sig själv utifrån den enskilda värderingsfasetten."] },
    ],
    related: [knowledgeLinks.neuroticism, knowledgeLinks.samvetsgrannhet, knowledgeLinks.metodik],
  },
  {
    slug: "vanlighet",
    title: "Vänlighet och tillmötesgående – Big Five och sex fasetter",
    description: "Vad innebär vänlighet (agreeableness) i Big Five? Förstå tillit, samarbete, hjälpsamhet och gränser i relationer, vardag och arbetsliv.",
    h1: "Vänlighet och tillmötesgående i Big Five",
    breadcrumb: "Tillmötesgående",
    intro: "Vänlighet, även kallat tillmötesgående, välvillighet eller agreeableness, beskriver på vilket sätt du brukar förhålla dig till andra människors behov och intressen. Persona använder namnet Tillmötesgående. Det handlar bland annat om tillit, omtanke och hur du agerar när viljor krockar.",
    definition: { title: "Vad betyder hög eller låg vänlighet?", paragraphs: ["Vid en högre nivå kan du ofta lägga stor vikt vid hänsyn och vilja hitta en väg framåt tillsammans. Vid en lägre nivå kan du vara mer selektiv med vem du litar på, vad du erbjuder och när du går med på andras förslag. Det är viktigt att se till vilken av fasetterna som bidrar till mönstret.", "Vänlighet är inget samlat mått på godhet, hederlighet eller respekt. Någon kan vara hjälpsam och samtidigt tydlig med sitt nej. En annan kan vara varm och omtänksam i enskilda situationer men vilja undersöka vad människor lovar innan förtroendet växer. Faktiskt beteende och samtycke är viktigare än etiketten i ett test."] },
    facets: [
      { code: "A1", name: "Tillit", summary: "Tendensen att initialt ge andra människor förtroende.", levels: "Högre tillit kan göra det lätt att samarbeta från start. En lägre nivå kan innebära att du hellre vill se erfarenhet av pålitlighet innan du förlitar dig på andra. Hur trygg situationen är spelar roll." },
      { code: "A2", name: "Uppriktighet och redlighet", summary: "Självskattade sätt att hantera egna intressen i samspel med andra.", levels: "En högre nivå följer svar som ligger närmare redlighet i originalets mätning. En lägre nivå behöver utforskas försiktigt; självskattningar kan påverkas av hur man vill uppfattas. Ingen enskild siffra avgör en persons ärlighet." },
      { code: "A3", name: "Hjälpsamhet", summary: "Hur gärna du erbjuder tid, energi och praktisk hjälp till andra.", levels: "En högre nivå kan märkas i att du gärna ställer upp spontant. En lägre kan märkas genom att du först behöver se hur en insats passar i din egen vardag. Hjälp förutsätter frivillighet." },
      { code: "A4", name: "Samarbete", summary: "Benägenheten att söka en gemensam lösning när olika intressen möts.", levels: "En högre nivå kan synas i viljan att förhandla lugnt. En lägre kan synas i att oenigheter lättare blir konfrontativa enligt originalets frågor. Saklig tydlighet och att kränka andra är skilda beteenden." },
      { code: "A5", name: "Blygsamhet", summary: "Hur mycket du brukar framhäva den egna positionen eller de egna förtjänsterna.", levels: "En högre nivå kan innebära att du gärna låter prestationerna tala för sig. En lägre nivå kan märkas i ett större behov av att framhålla egna styrkor. Detta är inte ett säkert mått på självkänsla." },
      { code: "A6", name: "Medkänsla", summary: "Benägenheten att beröras av andras svårigheter och önska att de får stöd.", levels: "En högre nivå kan märkas i stark igenkänning med den som har det svårt. Vid en lägre kan känslomässig berördhet få mindre plats i självskattningen. Omsorg omfattar också konkreta handlingar och kan inte sammanfattas av fyra svar." },
    ],
    sections: [
      { title: "Vänlighet i nära relationer – hänsyn och gränser", paragraphs: ["Om en partner vill ordna en helg på ett visst sätt kanske du snabbt tänker på hur den andra ska bli nöjd. Fråga dig om ditt ja faktiskt är frivilligt. Den som oftare säger vad hen själv vill kan på motsvarande sätt behöva fråga efter den andras perspektiv. En gemensam plan kan uttryckas tydligt utan att någon måste välja bort sina gränser.", "Att acceptera kränkningar är inget uttryck för att vara tillmötesgående. Lojalitet, omsorg och hänsyn är förenliga med ett nej. Återkommande press eller rädsla i en relation ska tas på allvar, och ska inte förklaras bort med ett personlighetsdrag."], links: [{ href:"/granser-i-relation", label:"Gränser i relationer" }] },
      { title: "Samarbete i arbetslivet", paragraphs: ["En kollega som gärna underlättar för gruppen kan märka att egna uppgifter blir lidande när många ber om hjälp. Att ge en avgränsad tid eller fråga om prioritering kan behålla det hjälpsamma beteendet. En kollega som lättare prövar ifrågasättande kan bidra med en annan källa till information; det hjälper att formulera frågorna sakligt och bjuda in svar.", "Vid oenighet kan ni börja med vad ni har samma mål kring, beskriva vilken sakfråga ni ser olika och bestämma hur ett beslut ska utvärderas. Vilka förutsättningar som finns för att samarbeta beror också på arbetsroller, makt och resurser."] },
      { title: "Varför vänlighet inte visar om någon är narcissist", paragraphs: ["Narcissistiska drag är ett separat forskningsområde. Ett högt eller lågt värde inom Tillmötesgående kan inte bekräfta ett personlighetssyndrom, avgöra om någon manipulerar eller bedöma en annan persons avsikter. Om det är ett relationsbeteende som bekymrar dig, utgå från vad som händer och vad det får för följder."], links: [{ href:"/narcissism", label:"Narcissistiska drag och personlighetssyndrom" }] },
    ],
    related: [knowledgeLinks.extraversion, knowledgeLinks.neuroticism, knowledgeLinks.tolkning],
  },
  {
    slug: "samvetsgrannhet",
    title: "Samvetsgrannhet och självdisciplin – Big Five och sex fasetter",
    description: "Förstå samvetsgrannhet i Big Five: självdisciplin, ordning, pliktkänsla, prestation och eftertanke med konkreta exempel för vardag, relationer och arbete.",
    h1: "Samvetsgrannhet och självdisciplin",
    breadcrumb: "Samvetsgrannhet",
    intro: "Samvetsgrannhet handlar om hur du brukar organisera uppgifter, ta ansvar, sträva mot mål, hålla fast vid det du planerat och väga olika handlingsalternativ. Självdisciplin är en av dimensionens sex fasetter. Ett värde ger en uppfattning om dina vanliga tendenser, inte en dom över din arbetsmoral.",
    definition: { title: "Vad innebär samvetsgrannhet i Big Five?", paragraphs: ["En högre nivå kan märkas som lust att planera, följa upp och få uppgifter färdiga även när arbetet är mindre lockande. En lägre nivå kan märkas genom en mer spontan arbetsgång, ändrade prioriteringar eller mindre intresse för ordning och långsiktig planering. Samvetsgrannhet kan därför rymma flera ganska olika sätt att hantera ansvar.", "Det är möjligt att vara målinriktad utan att hålla ordning på skrivbordet, eller vara ordningsam utan att vilja sätta höga prestationsmål. Energi, arbetstid, exekutiva funktioner och resurser påverkar också genomförande. De kan behöva undersökas separat från hur du brukar beskriva din personlighet."] },
    facets: [
      { code: "C1", name: "Tilltro till egen förmåga", summary: "Hur du brukar bedöma din möjlighet att lösa uppgifter och hantera det du tar dig an.", levels: "Vid en högre nivå kan du ofta känna dig förberedd att börja. Vid en lägre kan du behöva mer information eller stöd för att känna dig trygg. Skattningen mäter upplevd förmåga och kan inte avgöra faktisk skicklighet." },
      { code: "C2", name: "Ordningsamhet", summary: "Benägenhet att hålla reda på saker och föredra en tydlig ordning.", levels: "Högre värden kan märkas i återkommande organisering av material. Lägre kan synas i ett mer flexibelt eller mindre systematiskt sätt att hålla ordning. Vad som fungerar praktiskt beror också på miljön." },
      { code: "C3", name: "Pliktkänsla", summary: "Hur viktiga åtaganden, löften och överenskomna skyldigheter brukar kännas.", levels: "En högre nivå kan innebära att du ofta genomför det du lovat även när det är besvärligt. En lägre kan innebära att du lättare omprövar ett åtagande. Resultatet avgör inte om dina gränser, val eller handlingar är moraliskt riktiga." },
      { code: "C4", name: "Prestationssträvan", summary: "Viljan att anstränga sig, nå mål och göra mer än det som krävs.", levels: "Vid en högre nivå kan du uppskatta utmanande mål. Vid en lägre kan du prioritera att en uppgift blir tillräckligt bra och att det finns utrymme för annat. Den faktiska ambitionen varierar mellan olika livsområden." },
      { code: "C5", name: "Självdisciplin", summary: "Benägenhet att förbereda, genomföra och fortsätta med planerade uppgifter.", levels: "En högre nivå kan synas i att du ofta slutför även monotona moment. En lägre kan synas i att du skjuter upp en del av dem eller behöver konkreta delsteg. Motivation, hälsa och omständigheter behöver också vägas in." },
      { code: "C6", name: "Eftertanke", summary: "Tendensen att överväga alternativ och följder innan ett val görs.", levels: "Högre värden kan märkas i att du samlar information före ett beslut. Lägre kan märkas i en snabbare väg från idé till handling. Vilken takt som passar beror på hur kostsamt och reversibelt beslutet är." },
    ],
    sections: [
      { title: "Vardag och relationer – när ansvar ser olika ut", paragraphs: ["Den ena personen gör en detaljerad veckoplan för inköp och städning, den andra försöker lösa det som behövs när det uppstår. En lösning kan vara att komma överens om vilka saker som verkligen måste göras, vem som ansvarar för dem och när ni följer upp. Låt det finnas utrymme för olika arbetssätt så länge ansvaret blir begripligt för båda.", "Hög pliktkänsla kan hjälpa ett gemensamt åtagande att fungera, men det kan bli betungande om en person alltid tar på sig mer än rimligt. Ett flexibelt förhållningssätt kan skapa frihet att ompröva planer, samtidigt som otydliga löften kan belasta andra. Titta på det faktiska samspelet i stället för att tolka varje utebliven uppgift som ett karaktärsdrag."] },
      { title: "På arbetet – mål, struktur och flexibilitet", paragraphs: ["Vid ett längre projekt kan den som gillar ordning få hjälp av en tydlig lista över ansvar och datum. Den som ofta har hög prestationssträvan men lägre eftertanke kan ha nytta av ett kort beslutstillfälle där resurser och konsekvenser hinns med. Den som hellre arbetar spontant kan prova en enkel daglig startpunkt och en avgränsad leverans, samtidigt som det finns plats för nya prioriteringar.", "Höga egna krav kan ibland göra det svårt att bestämma när något är färdigt. Låga värden på en fasett kan spegla nuvarande krav eller hur den frågan förstås. Inget värde kan ensamt visa hur bra en person utför ett arbete, hur väl någon passar i en yrkesroll eller vilket stöd personen behöver."] },
      { title: "Självdisciplin och exekutiva funktioner", paragraphs: ["Att vilja genomföra en plan och att kunna organisera ett nästa steg kan vara olika saker. Stress, sömn, sjukdom, ADHD-relaterade svårigheter eller otydliga förutsättningar kan påverka genomförandet. En Big Five-skalpoäng kan inte avgöra vilken förklaring som stämmer. Prova att beskriva uppgiften som fastnar och vilken konkret förutsättning som skulle göra den lättare att starta."], links: [{ href:"/exekutiva-funktioner", label:"Vad exekutiva funktioner innebär" }, { href:"/prokrastinering", label:"Prokrastinering och praktisk igångsättning" }] },
    ],
    related: [knowledgeLinks.oppenhet, knowledgeLinks.neuroticism, knowledgeLinks.tolkning],
  },
] satisfies Factor[];

export function factorGuide(factor: Factor): KnowledgeGuide {
  const related = [knowledgeLinks.bigFive, ...factor.related, knowledgeLinks.fasetter, knowledgeLinks.metodik];
  return {
    route: `/big-five/${factor.slug}`,
    title: factor.title,
    description: factor.description,
    h1: factor.h1,
    breadcrumb: factor.breadcrumb,
    intro: factor.intro,
    sections: [factor.definition, {
      title: "De sex fasetterna i Persona",
      paragraphs: ["Följande delområden motsvarar IPIP-NEO-120 och namnen i Personas rapport. Vardagsexemplen illustrerar möjliga uttryck vid olika nivåer."],
      items: factor.facets.map(facet => ({ label: facet.name, body: `${facet.summary} ${facet.levels}` })),
    }, ...factor.sections],
    related: related.filter((link, index) => related.findIndex(other => other.href === link.href) === index),
    sources: [research.facets, research.johnson, research.fleeson],
  };
}
