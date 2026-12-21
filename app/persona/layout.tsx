import type { Metadata } from "next";
import { offer, title, description } from "./_ipip/settings";

export const metadata: Metadata = {
  title, description, alternates: { canonical: offer.url },
};
export default function PersonaLayout({ children }: { children: React.ReactNode }) {
  return children;
}
