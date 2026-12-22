import PersonaKnowledgeGuide, { personaKnowledgeMetadata } from "../_components/PersonaKnowledgeGuide";
import { personaMethodGuide } from "../../content/persona-big-five-guides";

export const metadata = personaKnowledgeMetadata(personaMethodGuide);
export default function Page() { return <PersonaKnowledgeGuide data={personaMethodGuide} />; }
