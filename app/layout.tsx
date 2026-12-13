import type { Metadata } from "next";
import "./globals.css";
import LocalizedDocument from "./_components/LocalizedDocument";
import SiteFooter from "./_components/SiteFooter";
import SiteHeader from "./_components/SiteHeader";
import { ga4NeutralConfiguration } from "./_analytics/ga4Neutral.server";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.relationsvarning.se"),
  title: "Relationsvarning – självtester, guider och kunskap",
  description:
    "Självtester, guider och verktyg om ADHD, autism, psykisk hälsa och relationer.",
  icons: {
    icon: "/icon.png",
  },
  other: {
    "p:domain_verify": "1cf0c8f0329365a4b1dc2e0dda1020d3",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const externalStatisticsMode = process.env.RV_GA4_NEUTRAL_MODE === "client" && process.env.VERCEL_ENV === "production"
    ? "client" : ga4NeutralConfiguration()?.mode;
  return <LocalizedDocument header={<SiteHeader />} footer={<SiteFooter />} externalStatisticsMode={externalStatisticsMode}>{children}</LocalizedDocument>;
}
