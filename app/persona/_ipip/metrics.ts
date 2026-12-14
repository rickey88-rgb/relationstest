import { productStatisticsPreference } from "../../_analytics/analytics";
import { sendProductMetric, type ProductMetric } from "../../_analytics/firstParty";

export function metric(event: Extract<ProductMetric,`persona_${string}`|"free_result_view">){
  if(productStatisticsPreference()==="granted") void sendProductMetric("persona_test",event);
}
