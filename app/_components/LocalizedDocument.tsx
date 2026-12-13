"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import Analytics from "../_analytics/AnalyticsProvider";
import type { Ga4NeutralMode } from "../_analytics/ga4Neutral";

export default function LocalizedDocument({ children, header, footer, externalStatisticsMode }: {
  children: ReactNode;
  header: ReactNode;
  footer: ReactNode;
  externalStatisticsMode?: Ga4NeutralMode | "client";
}) {
  const pathname = usePathname();
  const norsk = pathname === "/no" || pathname?.startsWith("/no/");
  const controlcenter = pathname === "/kontrollcenter";
  return <html lang={norsk ? "nb-NO" : "sv"}>
    <body className="antialiased">
      {!controlcenter && <Analytics market={norsk ? "no" : "sv"} externalMode={externalStatisticsMode} />}
      {!norsk && !controlcenter && header}
      {children}
      {!norsk && !controlcenter && footer}
    </body>
  </html>;
}
