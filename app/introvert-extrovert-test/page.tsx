import QuickTestPage, { quickMetadata } from "../_personaQuick/QuickTestPage";
import { social } from "../../content/persona-quick-tests";

export const metadata = quickMetadata(social);
export default function Page() { return <QuickTestPage test={social} />; }
