"use client";

import { bookProductAt } from "../_analytics/firstParty";
import { bookCheckoutEvent } from "../_analytics/testEvents";

type BookPurchaseAnalyticsProps = {
  productId: string;
  productName: string;
  price: number;
  offerType: "standard" | "analysis";
  paymentLink: string;
  className: string;
  children: string;
};

// The provider now measures all book landings from the same route allowlist.
export function BookLandingAnalytics(_props:
  Omit<BookPurchaseAnalyticsProps, "paymentLink" | "className" | "children"> & { waitForConsent?: boolean }) {
  return null;
}

export default function BookPurchaseAnalytics({ paymentLink, className, children }: BookPurchaseAnalyticsProps) {
  return <a
    data-rv="button"
    href={paymentLink}
    className={className}
    onClick={() => {
      const product = bookProductAt(window.location.pathname);
      if (product && /^https:\/\/buy\.stripe\.com\//.test(paymentLink)) bookCheckoutEvent(product);
    }}
  >{children}</a>;
}
