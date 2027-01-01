import PersonaKnowledgeGuide, { personaKnowledgeMetadata } from "../_components/PersonaKnowledgeGuide";
import { traits } from "../../content/persona-exploration-guides";

export const metadata = personaKnowledgeMetadata(traits);
export default function Page() { return <PersonaKnowledgeGuide data={traits} />; }
