import PersonaKnowledgeGuide, { personaKnowledgeMetadata } from "../_components/PersonaKnowledgeGuide";
import { bigFiveGuide } from "../../content/persona-big-five-guides";

export const metadata = personaKnowledgeMetadata(bigFiveGuide);
export default function Page() { return <PersonaKnowledgeGuide data={bigFiveGuide} />; }
