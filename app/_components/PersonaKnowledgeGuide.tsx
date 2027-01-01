import type { Metadata } from "next";
import Link from "next/link";
import EditorialSurface from "./EditorialSurface";
import { ContentGuide, GuideLinks, GuideSection, textLink } from "./ContentGuide";
import { EditorialArticleJsonLd, getEditorialArticleSchema, getEditorialMetadata } from "../_seo/editorialSeo";
import { knowledgeLinks, type KnowledgeGuide } from "../../content/persona-big-five-factors";

const siteUrl = "https://www.relationsvarning.se";
function articleDates(data: KnowledgeGuide) {
  const datePublished = data.published ?? "2026-12-22";
  return { datePublished, dateModified: data.modified ?? datePublished };
}

export function personaKnowledgeMetadata(data: KnowledgeGuide): Metadata {
  return {
    title: data.title,
    description: data.description,
    ...getEditorialMetadata({ route: data.route, title: data.title, description: data.description, ...articleDates(data) }),
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  };
}

export default function PersonaKnowledgeGuide({ data }: { data: KnowledgeGuide }) {
  const breadcrumbs = data.route.startsWith("/big-five/")
    ? [knowledgeLinks.bigFive]
    : data.route === "/persona-metodik" ? [knowledgeLinks.persona] : [];
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Startsida", item: `${siteUrl}/` },
      ...breadcrumbs.map((link, index) => ({ "@type": "ListItem", position: index + 2, name: link.label, item: siteUrl + link.href })),
      { "@type": "ListItem", position: breadcrumbs.length + 2, name: data.h1, item: siteUrl + data.route },
    ],
  };
  const articleSchema = {
    ...getEditorialArticleSchema({ route: data.route, title: data.h1, description: data.description, ...articleDates(data) }),
    inLanguage: "sv-SE",
  };

  return <EditorialSurface>
    <EditorialArticleJsonLd data={articleSchema} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema).replace(/</g, "\\u003c") }} />
    <ContentGuide title={data.h1} intro={data.intro} breadcrumbs={breadcrumbs} newsletter={false}>
      {data.sections.map(section => <GuideSection key={section.title} title={section.title}>
        {section.paragraphs?.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
        {section.items && <dl className="space-y-5 rounded-2xl border border-neutral-200 bg-neutral-50 p-5 sm:p-6">
          {section.items.map(item => <div key={item.label} className="space-y-1"><dt className="font-semibold text-neutral-950">{item.label}</dt><dd>{item.body}</dd></div>)}
        </dl>}
        {section.bullets && <ul className="list-disc space-y-3 pl-5">{section.bullets.map(bullet => <li key={bullet}>{bullet}</li>)}</ul>}
        {section.links && <ul className="space-y-2">{section.links.map(link => <li key={link.href}><Link className={textLink} href={link.href}>{link.label}</Link></li>)}</ul>}
      </GuideSection>)}
      <section data-rv="panel" className="mt-12 rounded-2xl border border-[#cadad1] bg-[#eff5f0] p-5 sm:p-7">
        <h2 className="text-2xl font-semibold tracking-tight text-neutral-950">Utforska dina egna drag med Persona</h2>
        <p className="mt-3 leading-7 text-neutral-700">Svara på 120 påståenden. Grundresultatet med de fem dimensionerna är gratis och den frivilliga premiumrapporten med 30 fasetter kostar 79 kr. Testet är till för egen reflektion. Den svenska arbetsöversättningen är ännu inte validerad.</p>
        <Link data-rv="button" className="mt-5 inline-flex min-h-12 items-center justify-center rounded-xl bg-[#153b3e] px-5 py-3 text-center font-semibold text-white hover:bg-[#176558] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#176558]" href="/persona">Läs om Persona – Big Five-testet</Link>
      </section>
      <GuideSection title="Fortsätt utforska personlighet"><GuideLinks links={data.related} /></GuideSection>
      <GuideSection title="Källor och vidare läsning">
        <p>Källorna nedan ger bakgrund till guiden. Vardagsexempel och övningar är redaktionella. Källorna validerar varken snabbtesterna eller den svenska versionen av Persona.</p>
        <ul className="space-y-3 text-sm">{data.sources.map(source => <li key={source.href}><a className={textLink} href={source.href}>{source.label}</a></li>)}</ul>
      </GuideSection>
    </ContentGuide>
  </EditorialSurface>;
}
