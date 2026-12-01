"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import Analytics from "../_analytics/AnalyticsProvider";
import type { Ga4NeutralMode } from "../_analytics/ga4Neutral";

export default function LocalizedDocument({ children, header, footer, ga4Mode }: {
  children: ReactNode;
  header: ReactNode;
  footer: ReactNode;
  ga4Mode?: Ga4NeutralMode;
}) {
  const pathname = usePathname();
  const norsk = pathname === "/no" || pathname?.startsWith("/no/");
  const controlcenter = pathname === "/kontrollcenter";
  return <html lang={norsk ? "nb-NO" : "sv"}>
    <body className="antialiased">
      {!controlcenter && <Analytics market={norsk ? "no" : "sv"} ga4Mode={norsk ? undefined : ga4Mode} />}
      {!norsk && !controlcenter && header}
      {children}
      {!norsk && !controlcenter && footer}
    </body>
  </html>;
}
