import type { Ref } from "react";
import { areaNames, areas, formatPercent, type Result } from "./model";
import { describeArea, impactText, standoutText } from "./interpretation";
import { levelTexts, profileTexts } from "./copy";
import NpfEverydayStrategies from "../../_components/NpfEverydayStrategies";
const section = "mt-8 space-y-4 rounded-2xl border border-neutral-200 p-5 leading-7 sm:p-6";
const link = "underline underline-offset-4 decoration-neutral-400 focus-visible:outline-2 focus-visible:outline-offset-4";
const strategies = {
  socialInteraction: "Bestäm i förväg hur länge du vill delta i ett socialt sammanhang. Ge dig själv tid efteråt och jämför med hur det brukar kännas utan paus.",
  socialCommunication: "Be om ett konkret exempel eller en skriftlig sammanfattning när något är otydligt. Bekräfta vad ni kom överens om i en mening.",
  predictabilityFlexibility: "Skriv ner vad som är bestämt och vad som kan ändras inför en aktivitet. Bestäm en enkel reservplan för den ändring som skulle vara svårast.",
  sensory: "Välj en återkommande miljö med många intryck. Testa en förändring i taget, till exempel en lugnare plats eller ett besök vid en tystare tid.",
  focusedInterests: "Lägg in en påminnelse en stund innan du behöver byta aktivitet. Skriv ner var du ska fortsätta så att du lättare kan återvända till det du gjorde.",
  impactHistory: "Välj en vardagssituation som tar energi. Anteckna vilka förberedelser och vilken återhämtning du behöver och testa att avsätta tid för en av dem.",
};
export default function ReportView({ result, heading }: { result: Result; heading?: Ref<HTMLHeadingElement> }) {
  const suggestions = [...areas].sort((a, b) => result.scores[b] - result.scores[a]).slice(0, 2)
    .filter(area => result.scores[area] > 0).map(area => ({ label: areaNames[area], text: strategies[area] }));
  return <>
        <section data-flow="card" data-rv-autism-unlocked className={section} aria-labelledby="result-heading"><h2 id="result-heading" ref={heading} tabIndex={-1} className="text-2xl font-semibold outline-none">Din övergripande profil</h2>
          <p className="text-xl font-semibold">{result.level}</p><p className="text-4xl font-semibold tabular-nums">{formatPercent(result.symptomIndex)} / 100</p>
          <p className="text-sm text-neutral-600">Symptomindex för fem områden. Detta är självskattningspoäng, inte sannolikheten att ha autism.</p>
          <p>{levelTexts[result.level]}</p>
          {result.impactModifier !== "standard" && <p>{impactText(result).title}. {impactText(result).text}</p>}
        </section>
        <section data-flow="card" className={section}><h2 className="text-2xl font-semibold">Det som sticker ut mest</h2><p>{standoutText(result)}</p></section>
        <section data-flow="card" className={section}><h2 className="text-2xl font-semibold">Dina sex områden</h2><div className="grid gap-3 sm:grid-cols-2">{areas.map(area => <div data-flow="inset" key={area} className="min-w-0 space-y-3 rounded-xl bg-neutral-50 p-4"><h3 className="font-semibold">{areaNames[area]}</h3><p className="tabular-nums">{formatPercent(result.scores[area])} / 100</p><div className="h-2 overflow-hidden rounded bg-neutral-200" aria-hidden="true"><div data-flow="fill" className="h-full rounded bg-neutral-700" style={{ width: result.scores[area] + "%" }} /></div><p>{describeArea(area, result.scores[area])}</p></div>)}</div></section>
        <section data-flow="card" className={section}><h2 className="text-2xl font-semibold">Din produktprofil</h2><h3 className="text-xl font-semibold">{result.profileType}</h3><p>{profileTexts[result.profileType]}</p><p className="text-sm text-neutral-600">Profilen är en beskrivning inom detta självtest, inte en klinisk diagnos eller en diagnostisk subtyp. Produktnivåer och profilgränser är inte kliniskt validerade cutoffs.</p></section>
        <section data-flow="card" className={section}><h2 className="text-2xl font-semibold">Vardagspåverkan och långvarighet</h2><h3 className="text-xl font-semibold">{impactText(result).title}</h3><p>{impactText(result).text}</p></section>
        <section data-flow="card" className={section}><h2 className="text-2xl font-semibold">Vad som talar för ett mer autismrelaterat mönster</h2>{result.supporting.length ? <ul className="list-disc space-y-3 pl-5">{result.supporting.map(text => <li key={text}>{text}</li>)}</ul> : <p>Dina svar ger inte tydligt stöd för de kombinationer av förhöjda områden, vardagspåverkan eller tidigare svårigheter som den här modellen lyfter fram.</p>}</section>
        <section data-flow="card" className={section}><h2 className="text-2xl font-semibold">Vad som gör bilden mindre tydlig</h2>{result.lessClear.length ? <ul className="list-disc space-y-3 pl-5">{result.lessClear.map(text => <li key={text}>{text}</li>)}</ul> : <p>Inga av modellens särskilda dämpande faktorer framträder i dina svar. Det betyder inte att andra förklaringar har uteslutits.</p>}</section>
        <section data-flow="card" className={section}><h2 className="text-2xl font-semibold">Andra möjliga förklaringar</h2><p>Liknande svårigheter och egenskaper kan även förekomma av andra skäl, exempelvis ADHD, social ångest, långvarig stress, sömnbrist eller annan belastning. Resultatet bör därför ses som en strukturerad självskattning och inte som en diagnos.</p><p>Även depression, personlighetsdrag och sensorisk känslighet utan autism kan vara relevanta för en bred bedömning. Detta förklarar inte bort dina upplevelser; ett webbtest kan inte avgöra orsaken.</p></section>
        <NpfEverydayStrategies suggestions={suggestions} className={section} />
        <p className="mt-8 text-sm leading-6 text-neutral-600">Det här resultatet ställer ingen diagnos. En autismbedömning behöver väga in utvecklingshistoria, funktion över tid, flera delar av livet och alternativa förklaringar. <a href="https://www.1177.se/sjukdomar--besvar/hjarna-och-nerver/neuropsykiatriska-funktionsnedsattningar/autism/" className={link}>Läs om autism och att söka stöd på 1177.</a></p>
</>; }
