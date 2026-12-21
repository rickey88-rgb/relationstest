import type { Metadata } from "next";
import LocalCheckout from "../../npf-profil/LocalCheckout";
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function Page() { return <LocalCheckout product="autism" />; }
