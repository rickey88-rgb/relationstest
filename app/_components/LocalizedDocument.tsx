"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import Analytics from "../_analytics/AnalyticsProvider";

export default function LocalizedDocument({ children, header, footer, ga4Sandbox = false }: {
  children: ReactNode;
  header: ReactNode;
  footer: ReactNode;
  ga4Sandbox?: boolean;
}) {
  const pathname = usePathname();
  const norsk = pathname === "/no" || pathname?.startsWith("/no/");
  const controlcenter = pathname === "/kontrollcenter";
  return <html lang={norsk ? "nb-NO" : "sv"}>
    <body className="antialiased">
      {!controlcenter && <Analytics market={norsk ? "no" : "sv"} ga4Sandbox={!norsk && ga4Sandbox} />}
      {!norsk && !controlcenter && header}
      {children}
      {!norsk && !controlcenter && footer}
    </body>
  </html>;
}
