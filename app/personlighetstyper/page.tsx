import PersonaKnowledgeGuide, { personaKnowledgeMetadata } from "../_components/PersonaKnowledgeGuide";
import { types } from "../../content/persona-exploration-guides";

export const metadata = personaKnowledgeMetadata(types);
export default function Page() { return <PersonaKnowledgeGuide data={types} />; }
