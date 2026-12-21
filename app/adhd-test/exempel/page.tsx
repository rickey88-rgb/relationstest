import type { Metadata } from "next";
import DemoPage from "../../npf-profil/DemoPage";

export const metadata: Metadata = { title: "Så fungerar ADHD-testet | Relationsvarning", robots: { index: false, follow: true } };

export default async function Examples({ searchParams }: { searchParams: Promise<{ profil?: string | string[] }> }) {
  return <DemoPage product="adhd" profile={(await searchParams).profil} />;
}
