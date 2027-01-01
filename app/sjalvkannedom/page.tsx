import PersonaKnowledgeGuide, { personaKnowledgeMetadata } from "../_components/PersonaKnowledgeGuide";
import { self } from "../../content/persona-exploration-guides";

export const metadata = personaKnowledgeMetadata(self);
export default function Page() { return <PersonaKnowledgeGuide data={self} />; }
