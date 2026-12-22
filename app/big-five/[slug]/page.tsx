import { notFound } from "next/navigation";
import PersonaKnowledgeGuide, { personaKnowledgeMetadata } from "../../_components/PersonaKnowledgeGuide";
import { bigFiveSubguides } from "../../../content/persona-big-five-guides";

type PageProps = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return bigFiveSubguides.map(guide => ({ slug: guide.route.slice("/big-five/".length) }));
}

async function getGuide(params: PageProps["params"]) {
  const { slug } = await params;
  const guide = bigFiveSubguides.find(item => item.route === `/big-five/${slug}`);
  if (!guide) notFound();
  return guide;
}

export async function generateMetadata({ params }: PageProps) {
  return personaKnowledgeMetadata(await getGuide(params));
}

export default async function Page({ params }: PageProps) {
  return <PersonaKnowledgeGuide data={await getGuide(params)} />;
}
