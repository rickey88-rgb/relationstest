import QuickTestPage, { quickMetadata } from "../_personaQuick/QuickTestPage";
import { strengths } from "../../content/persona-quick-tests";

export const metadata = quickMetadata(strengths);
export default function Page() { return <QuickTestPage test={strengths} />; }
