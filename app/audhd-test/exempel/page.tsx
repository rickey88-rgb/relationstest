import type { Metadata } from "next";
import AudhdDemoPage from "../customer/AudhdDemoPage";

export const metadata: Metadata = {
  title: "Så fungerar AuDHD-testet | Relationsvarning",
  description: "Se hur AuDHD-testet analyserar svar och skapar en personlig rapport. Utforska tre kompletta exempelrapporter.",
  robots: { index: false, follow: true },
};

export default async function Examples({ searchParams }: { searchParams: Promise<{ profil?: string | string[] }> }) {
  const { profil } = await searchParams;
  return <AudhdDemoPage market="sv" profile={Array.isArray(profil) ? "" : profil} />;
}
