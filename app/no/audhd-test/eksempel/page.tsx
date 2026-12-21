import type { Metadata } from "next";
import AudhdDemoPage from "../../../audhd-test/customer/AudhdDemoPage";

export const metadata: Metadata = {
  title: "Slik virker AuDHD-testen | Relationsvarning",
  description: "Se hvordan AuDHD-testen analyserer svar og lager en personlig rapport. Utforsk tre komplette eksempelrapporter.",
  robots: { index: false, follow: true },
};

export default async function Examples({ searchParams }: { searchParams: Promise<{ profil?: string | string[] }> }) {
  const { profil } = await searchParams;
  return <AudhdDemoPage market="no" profile={Array.isArray(profil) ? "" : profil} />;
}
