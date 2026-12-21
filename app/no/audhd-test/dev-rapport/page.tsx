import type { Metadata } from "next";
import { ReportPreview } from "../../../audhd-test/report-v2/ReportPreview";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "AuDHD 2.0 – forhåndsvisning",
  robots: { index: false, follow: false },
};

export default function Page({ searchParams }: { searchParams: Promise<{ example?: string; view?: string }> }) {
  return <ReportPreview query={searchParams} market="no" />;
}
