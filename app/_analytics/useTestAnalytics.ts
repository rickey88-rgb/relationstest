"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CONSENT_EVENT } from "./analytics";
import { answerEvent, checkoutEvent, diagnosticEvent, freeResultEvent, paywallEvent, premiumOfferEvent, purchaseEvent, restartEvents, teaserEvent } from "./testEvents";
import type { TestId } from "./config";
import type { FreeResultProduct, NpfStatisticsProduct } from "./firstParty";

function useVisibleMeasurement(recordView: () => void) {
  const [element, setElement] = useState<HTMLElement | null>(null);
  const ref = useCallback((node: HTMLElement | null) => { setElement(node); }, []);
  useEffect(() => {
    if (!element) return;
    const record = () => {
      const rect = element.getBoundingClientRect();
      if (document.visibilityState === "visible" && rect.height > 0 && rect.bottom > 0 && rect.top < window.innerHeight) recordView();
    };
    const observer = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(record, { threshold: [0, 0.1] });
    if (observer) observer.observe(element);
    else { record(); window.addEventListener("scroll", record, { passive: true }); }
    document.addEventListener("visibilitychange", record);
    window.addEventListener(CONSENT_EVENT, record);
    return () => {
      observer?.disconnect();
      if (!observer) window.removeEventListener("scroll", record);
      document.removeEventListener("visibilitychange", record);
      window.removeEventListener(CONSENT_EVENT, record);
    };
  }, [element, recordView]);
  return ref;
}

export function usePaywallMeasurement(id: TestId | "persona_test") {
  return useVisibleMeasurement(useCallback(() => paywallEvent(id), [id]));
}

export function useNpfResultMeasurement(id: NpfStatisticsProduct) {
  const resultRef = useFreeResultMeasurement(id);
  const offerRef = useVisibleMeasurement(useCallback(() => premiumOfferEvent(id), [id]));
  return { resultRef, offerRef };
}

export function useFreeResultMeasurement(id: FreeResultProduct) {
  return useVisibleMeasurement(useCallback(() => freeResultEvent(id), [id]));
}

export function useTestAnalytics(id: TestId, total: number) {
  const paywallRef = usePaywallMeasurement(id);
  return useMemo(() => ({ paywallRef,
    answer: (answered: number, currentQuestion: number, newlyAnswered = true) => answerEvent(id, answered, currentQuestion, total, newlyAnswered),
    checkout: (navigate: () => void) => checkoutEvent(id, navigate), purchase: () => purchaseEvent(id), teaser: () => teaserEvent(id), analysisView: () => diagnosticEvent(id, "analysis_view"), resultView: () => diagnosticEvent(id, "result_view"), restart: () => restartEvents(id),
  }), [id, paywallRef, total]);
}
