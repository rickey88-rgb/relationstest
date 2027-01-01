import QuickTestPage, { quickMetadata } from "../_personaQuick/QuickTestPage";
import { profile } from "../../content/persona-quick-tests";

export const metadata = quickMetadata(profile);
export default function Page() { return <QuickTestPage test={profile} />; }
