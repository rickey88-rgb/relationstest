import { trafficChannels } from "./firstParty";

export const ga4NeutralConsentVersion = "ga4-neutral-sandbox-v2";
export type Ga4NeutralMode = "sandbox" | "production";
export function ga4ConsentVersion(mode: Ga4NeutralMode) {
  return mode === "sandbox" ? ga4NeutralConsentVersion : "ga4-neutral-v2";
}
export const ga4NeutralPages = { "/": "home", "/bocker": "catalog" } as const;
export const ga4NeutralClientPattern = /^[1-9]\d{0,9}\.[1-9]\d{0,9}$/;

const pages = {
  home: { page_location: "https://www.relationsvarning.se/", page_title: "Relationsvarning" },
  catalog: { page_location: "https://www.relationsvarning.se/bocker", page_title: "Böcker" },
} as const;

const campaignGroups = {
  paid_search: { source: "search", medium: "cpc" },
  organic_search: { source: "search", medium: "organic" },
  social: { source: "social", medium: "social" },
  email: { source: "newsletter", medium: "email" },
  referral: { source: "referral", medium: "referral" },
} as const;

export function neutralTrafficPayload(body: unknown, debug = false, sendCampaignDetails = false) {
  if (!body || typeof body !== "object" || Array.isArray(body) || Object.keys(body).length !== 3
    || !("client" in body) || typeof body.client !== "string" || !ga4NeutralClientPattern.test(body.client)
    || !("page" in body) || (body.page !== "home" && body.page !== "catalog")
    || !("channel" in body) || !trafficChannels.some(channel => channel === body.channel)) return null;
  const sessionId = Number(body.client.split(".")[0]);
  const campaign = sendCampaignDetails && body.channel !== "unknown"
    ? campaignGroups[body.channel as keyof typeof campaignGroups] : undefined;
  return {
    client_id: body.client,
    consent: { ad_user_data: "DENIED", ad_personalization: "DENIED" },
    events: [...(campaign ? [{ name: "campaign_details", params: { ...campaign, session_id: sessionId } }] : []), { name: "page_view", params: {
      ...pages[body.page],
      session_id: sessionId, engagement_time_msec: 1000,
      page_group: body.page, source_group: body.channel, ignore_referrer: true,
      ...(debug ? { debug_mode: true } : {}),
    } }],
  };
}
