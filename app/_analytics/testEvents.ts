import { productStatisticsPreference } from "./analytics";
import { isProductMetricFor, progressMetrics, sendProductMetric, type FreeResultProduct, type NpfStatisticsProduct, type ProductMetric } from "./firstParty";
import type { TestId } from "./config";
import { npfLocalPreview } from "../_content/npfLocalPreview";
import { recordConversionStage } from "./conversionPilot.client";
import { recordGa4IqStage, resetGa4IqStages } from "./ga4Web";

// Each counter is attempted once per observed journey in this page lifetime.
// The server receives a product and a counter name, never a journey identifier.
const recordedProductMetrics = new Map<string, Map<ProductMetric, Promise<boolean>>>();
let checkoutNavigationInFlight = false;

function recordProductMetric(product: string, event: ProductMetric, after?: ProductMetric) {
  if (productStatisticsPreference() !== "granted" || !isProductMetricFor(product, event)) return;
  const stages = recordedProductMetrics.get(product) ?? new Map<ProductMetric, Promise<boolean>>();
  if (stages.has(event) || (after && !stages.has(after))) return;
  recordedProductMetrics.set(product, stages);
  const previous = after && stages.get(after);
  const accepted = previous ? previous.then(ok => ok && recordedProductMetrics.get(product) === stages
    && productStatisticsPreference() === "granted" && sendProductMetric(product, event)) : sendProductMetric(product, event);
  stages.set(event, accepted);
}

export function recordProductLanding(product: string) {
  if (productStatisticsPreference() !== "granted" || !isProductMetricFor(product, "product_landing_view")) return false;
  void sendProductMetric(product, "product_landing_view");
  if(product==="iq_test"&&process.env.NEXT_PUBLIC_IQ2_LAUNCH_APPROVED==="true")void sendProductMetric("iq2_test","product_landing_view");
  return true;
}

const iq2MetricKey="rv-iq2-metrics-v1";
export function recordIq2Metric(attemptId:string,event:ProductMetric){
  if(!isProductMetricFor("iq2_test",event))return;
  try{
    const saved=JSON.parse(localStorage.getItem(iq2MetricKey)??"null") as {attemptId?:string;events?:ProductMetric[];ga4?:string[]}|null;
    const events=saved?.attemptId===attemptId&&Array.isArray(saved.events)?saved.events:[];
    const ga4=saved?.attemptId===attemptId&&Array.isArray(saved.ga4)?saved.ga4:[];
    if(productStatisticsPreference()==="granted"&&!events.includes(event)){
      events.push(event);
      localStorage.setItem(iq2MetricKey,JSON.stringify({attemptId,events,ga4}));
      // The historical total and IQ2 subset are separate aggregate series.
      if(event!=="iq2_qualified")void sendProductMetric("iq_test",event);
      void sendProductMetric("iq2_test",event);
    }
    if(!ga4.includes(event)&&["test_start","test_complete","paywall_view","test_checkout"].includes(event)&&recordGa4IqStage(event==="test_checkout"?"begin_checkout":event as Parameters<typeof recordGa4IqStage>[0],"iq2-presentation-3")){
      ga4.push(event);localStorage.setItem(iq2MetricKey,JSON.stringify({attemptId,events,ga4}));
    }
  }catch{/* A statistics failure cannot affect the test or purchase. */}
}

export function recordProductProgress(product: string, answered: number, total: number) {
  if (!Number.isInteger(total) || !Number.isInteger(answered) || total < 1 || answered < 1 || answered > total) return;
  if (answered === 1) recordProductMetric(product, "test_start");
  let prerequisite: ProductMetric = "test_start";
  for (const [percent, event] of progressMetrics) {
    if (answered * 100 < total * percent) break;
    recordProductMetric(product, event, prerequisite);
    prerequisite = event;
  }
  if (answered === total) recordProductMetric(product, "test_complete", prerequisite);
}

export function answerEvent(id: TestId, answered: number, _currentQuestion: number, total: number, newlyAnswered = true) {
  if (npfLocalPreview) return;
  if (total > 0) {
    if (answered === 1) recordConversionStage(id, "start");
    if (answered === total) recordConversionStage(id, "complete");
    if (id === "iq_test" && newlyAnswered) {
      if (answered === 1) recordGa4IqStage("test_start");
      if (answered === total) recordGa4IqStage("test_complete");
    }
  }
  recordProductProgress(id, answered, total);
}

export function paywallEvent(id: TestId | "persona_test") {
  if (npfLocalPreview) return;
  if (id === "iq_test") recordGa4IqStage("paywall_view");
  recordProductMetric(id, "paywall_view");
  if (id !== "persona_test") recordConversionStage(id, "paywall");
}

export function freeResultEvent(id: FreeResultProduct) {
  if (npfLocalPreview) return;
  recordProductMetric(id, "free_result_view");
}

export function premiumOfferEvent(id: NpfStatisticsProduct) {
  if (npfLocalPreview) return;
  recordProductMetric(id, "premium_offer_view");
  // The separately consented AuDHD study uses the historical stage name.
  recordConversionStage(id, "paywall");
}

export function internalCheckoutEvent(product: string) {
  if (product === "iq_test") recordGa4IqStage("begin_checkout");
  recordProductMetric(product, "test_checkout");
}

export function playbookBuyEvent() {
  recordProductMetric("adhd_playbook", "book_buy_click");
}

export function bookCheckoutEvent(product: string) {
  recordProductMetric(product, "book_checkout_start");
}

export function checkoutEvent(id: TestId, navigate?: () => void) {
  if (checkoutNavigationInFlight) return false;
  if (navigate) checkoutNavigationInFlight = true;
  try { internalCheckoutEvent(id); } catch { /* Statistics cannot interrupt a purchase. */ }
  if (navigate) {
    window.addEventListener?.("pageshow", () => { checkoutNavigationInFlight = false; }, { once: true });
    navigate();
  }
  return false;
}

// Legacy return URLs and local reports cannot produce a verified purchase.
export function purchaseEvent(_id: TestId) {}
export function teaserEvent(_id: TestId) {}
export function diagnosticEvent(_id: TestId, _name: "analysis_view" | "result_view") {}
export function restartEvents(id: TestId) {
  if (id === "iq_test") resetGa4IqStages();
  restartProductMetrics(id);
}
export function restartProductMetrics(id: string) { recordedProductMetrics.delete(id); }
export function clearProductMetricMemory() { recordedProductMetrics.clear(); }
export function clearAttemptMemory() { clearProductMetricMemory(); checkoutNavigationInFlight = false; }
