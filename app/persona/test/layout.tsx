import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Persona – Big Five-test på svenska",
  robots: { index: false, follow: false },
};
export default function TestLayout({ children }: { children: React.ReactNode }) { return children; }
