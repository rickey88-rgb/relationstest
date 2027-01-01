import EditorialSurface from "../_components/EditorialSurface";
import ADHDGuide, { adhdMetadata } from "../_components/ADHDGuide";

export const metadata = adhdMetadata("odiagnostiserad-adhd");

export default function Page() {
  return <EditorialSurface><ADHDGuide slug="odiagnostiserad-adhd" /></EditorialSurface>;
}
