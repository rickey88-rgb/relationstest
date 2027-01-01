import type { Metadata } from "next";
import Link from "next/link";
import guides from "../../content/adhd-guides.json";
import { ContentGuide, GuideSection, textLink } from "./ContentGuide";
import GuideNextSteps from "./GuideNextSteps";

const sources = {
  "1177": { href: "https://www.1177.se/sjukdomar--besvar/hjarna-och-nerver/neuropsykiatriska-funktionsnedsattningar/adhd/", label: "1177 – ADHD och vägar till stöd" },
  nimh: { href: "https://www.nimh.nih.gov/health/publications/adhd-what-you-need-to-know", label: "NIMH – ADHD hos vuxna" },
  nhs: { href: "https://www.nhs.uk/conditions/adhd-adults/", label: "NHS – symtom och bedömning hos vuxna" },
  assessment: { href: "https://vardochinsats.se/adhd/kartlaeggning-och-utredning/diagnostisk-utredning-vuxna/", label: "Nationella vård- och insatsprogram – diagnostisk utredning av vuxna" },
  fatigue: { href: "https://www.1177.se/liv--halsa/psykisk-halsa/har-du-svart-att-sova/trotthet/", label: "1177 – orsaker till trötthet och när du bör söka vård" },
  emotions: { href: "https://pubmed.ncbi.nlm.nih.gov/32164655/", label: "Beheshti med flera (2020) – metaanalys om känsloreglering hos vuxna med ADHD" },
  timePerception: { href: "https://pubmed.ncbi.nlm.nih.gov/36833791/", label: "Forskningsöversikt om tidsuppfattning hos vuxna med ADHD (2023)" },
  cognitiveSupport: { href: "https://www.1177.se/undersokning-behandling/hjalpmedel/hjalpmedel-for-kognition-och-kommunikation/hjalpmedel-for-kognitivt-stod/", label: "1177 – hjälpmedel för kognitivt stöd, tid och planering" },
};

function getGuide(slug: string) {
  const guide = guides.find((item) => item.slug === slug);
  if (!guide) throw new Error(`Unknown ADHD guide: ${slug}`);
  return guide;
}

export function adhdMetadata(slug: string): Metadata {
  const guide = getGuide(slug);
  return {
    title: guide.title,
    description: guide.description,
    alternates: { canonical: `https://www.relationsvarning.se/${guide.slug}` },
  };
}

export default function ADHDGuide({ slug }: { slug: string }) {
  const guide = getGuide(slug);
  const audhdRelevant = ["adhd-vuxna", "adhd-i-vardagen", "adhd-symtom-vuxna", "adhd-kvinnor"].includes(slug);
  const procrastinationRelevant = ["adhd-symtom-vuxna", "adhd-i-vardagen", "har-jag-adhd"].includes(slug);
  const executiveRelevant = ["adhd-symtom-vuxna", "adhd-i-vardagen", "adhd-vuxna"].includes(slug);
  const dcdRelevant = ["adhd-symtom-vuxna", "adhd-i-vardagen", "adhd-vuxna"].includes(slug);
  return <ContentGuide title={guide.h1} intro={guide.intro}>
    {guide.checklist && <GuideSection title="Checklista för ADHD hos vuxna">
      <p>Markera situationer du ofta känner igen, även under lugnare veckor. Välj sedan en att beskriva närmare. Listan ger inga poäng. Antalet kryss kan inte avgöra om du har ADHD.</p>
      <fieldset data-rv="panel" className="min-w-0 rounded-2xl border border-neutral-200 bg-neutral-50 px-5 py-2">
        <legend className="sr-only">Vilka situationer återkommer i din vardag?</legend>
        {guide.checklist.map(item => <label key={item} className="flex min-h-12 cursor-pointer items-start gap-3 border-b border-neutral-200 py-3 last:border-0">
          <input type="checkbox" className="mt-1 size-5 shrink-0 accent-[#27666A] focus-visible:outline-2 focus-visible:outline-offset-4" />
          <span>{item}</span>
        </label>)}
      </fieldset>
      <p>Var hände det senast? Vad blev följden? Fundera på om samma sak händer på fler platser och vad som hjälper. Du kan också <Link href="/adhd-test" className={textLink}>göra ADHD-testet för vuxna</Link> för en mer strukturerad självskattning.</p>
    </GuideSection>}
    {guide.sections.map((section, index) => <GuideSection key={section.heading} title={section.heading}>
      {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      {section.link && <p>{section.link.before}{" "}<Link href={section.link.href} className={textLink}>{section.link.label}</Link>{" "}{section.link.after}</p>}
      {slug === "adhd-i-vardagen" && section.heading.startsWith("Hushåll och relationer") && <p>Om städningen blir lättare med en tydlig början kan du prova ett <Link href="/verktyg/stadschema" className={textLink}>städschema med konkreta deluppgifter</Link> och anpassa det efter tid och ork.</p>}
      {index === 1 && guide.anchor && !guide.checklist && <p>{guide.context}{" "}<Link href="/adhd-test" className={textLink}>{guide.anchor}</Link>.</p>}
      {section.playbook && <p>{section.playbook} <Link href="/adhd-playbook" className={textLink}>ADHD PLAYBOOK</Link>.</p>}
      {index === 1 && ["har-jag-adhd", "adhd-symtom-vuxna", "adhd-vuxna"].includes(slug) && <p>Om det framför allt är svårt att hålla fokus, komma igång och organisera vardagen kan du läsa mer om <Link href="/add-test" className={textLink}>ADD och ouppmärksamma ADHD-drag hos vuxna</Link> och hur det befintliga självtestet kan användas för reflektion.</p>}
      {index === 1 && (slug === "har-jag-adhd" || slug === "adhd-symtom-vuxna") && <p>Om du överväger en utredning finns en checklista med frågor till mottagningen i vår artikel om <Link href="/uppdrag-granskning-adhd" className={textLink}>SVT:s granskning av ADHD-vården</Link>.</p>}
      {index === 1 && guide.anchor && <p>Om frågan främst gäller samspelet med en partner finns också guiden om <Link href="/adhd-och-relationer" className={textLink}>ADHD och relationer</Link>.</p>}
      {index === 1 && audhdRelevant && <p>Om du också känner igen behov av förutsägbarhet, sensorisk känslighet eller mycket anpassning kan <Link href="/audhd-test" className={textLink}>AuDHD-testet för vuxna</Link> ge ett bredare reflektionsunderlag.</p>}
      {index === 1 && procrastinationRelevant && <p>Om det främst är svårt att börja eller du ofta skjuter upp sådant du vill få gjort kan du läsa vår breda guide om <Link href="/prokrastinering" className={textLink}>prokrastinering</Link>.</p>}
      {index === 1 && executiveRelevant && <p>För en bredare förklaring av planering, arbetsminne, igångsättning och självreglering, läs om <Link href="/exekutiva-funktioner" className={textLink}>exekutiva funktioner</Link>.</p>}
      {index === 1 && dcdRelevant && <p>Motoriska koordinationssvårigheter är inte ett kärnsymtom i ADHD, men kan förekomma samtidigt. Läs om <Link href="/dyspraxi-dcd-vuxna" className={textLink}>dyspraxi och DCD hos vuxna</Link> om motorik påverkar vardagen.</p>}
    </GuideSection>)}
    <GuideSection title="Källor och vidare läsning">
      <p className="text-sm">Vårdkällorna beskriver ADHD och bedömning. Vardagsexemplen i guiden är illustrationer, inte diagnostiska kriterier.</p>
      <ul className="space-y-2 text-sm">{guide.sources.map((id) => {
        const source = sources[id as keyof typeof sources];
        return <li key={id}><a href={source.href} className={`inline-flex min-h-11 items-center ${textLink}`}>{source.label}</a></li>;
      })}</ul>
    </GuideSection>
    <GuideNextSteps sourcePage={`/${slug}`} />
  </ContentGuide>;
}
