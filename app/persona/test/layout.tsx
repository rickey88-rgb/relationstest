import type { Metadata } from "next";
export const metadata: Metadata = {
  title: process.env.NODE_ENV === "development" ? "Persona – Big Five-test på svenska" : "PERSONA – din personliga upptäcktsresa | Relationsvarning",
  robots: { index: false, follow: false },
};
export default function TestLayout({ children }: { children: React.ReactNode }) { return children; }
