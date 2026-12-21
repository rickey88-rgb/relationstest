import type { Metadata } from "next";
import AudhdLocalCheckout from "../customer/AudhdLocalCheckout";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function Page() { return <AudhdLocalCheckout market="sv" />; }
