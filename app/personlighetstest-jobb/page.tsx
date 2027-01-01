import PersonaKnowledgeGuide, { personaKnowledgeMetadata } from "../_components/PersonaKnowledgeGuide";
import { jobs } from "../../content/persona-exploration-guides";

export const metadata = personaKnowledgeMetadata(jobs);
export default function Page() { return <PersonaKnowledgeGuide data={jobs} />; }
