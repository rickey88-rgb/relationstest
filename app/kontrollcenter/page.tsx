import type { Metadata } from "next";
import Controlcenter from "./Controlcenter";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Relationsvarning Kontrollcenter",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function ControlcenterPage() {
  return <Controlcenter />;
}
