import PersonaKnowledgeGuide, { personaKnowledgeMetadata } from "../_components/PersonaKnowledgeGuide";
import { models } from "../../content/persona-exploration-guides";

export const metadata = personaKnowledgeMetadata(models);
export default function Page() { return <PersonaKnowledgeGuide data={models} />; }
