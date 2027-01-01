import PersonaKnowledgeGuide, { personaKnowledgeMetadata } from "../_components/PersonaKnowledgeGuide";
import { colors } from "../../content/persona-exploration-guides";

export const metadata = personaKnowledgeMetadata(colors);
export default function Page() { return <PersonaKnowledgeGuide data={colors} />; }
