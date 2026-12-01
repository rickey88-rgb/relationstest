import { trafficChannels } from "./firstParty";

export const ga4NeutralConsentVersion = "ga4-neutral-sandbox-v1";
export type Ga4NeutralMode = "sandbox" | "production";
export function ga4ConsentVersion(mode: Ga4NeutralMode) {
  return mode === "sandbox" ? ga4NeutralConsentVersion : "ga4-neutral-v1";
}
export const ga4NeutralPages = { "/": "home", "/bocker": "catalog" } as const;
export const ga4NeutralClientPattern = /^[1-9]\d{0,9}\.[1-9]\d{0,9}$/;

export function neutralTrafficPayload(body: unknown) {
  if (!body || typeof body !== "object" || Array.isArray(body) || Object.keys(body).length !== 3
    || !("client" in body) || typeof body.client !== "string" || !ga4NeutralClientPattern.test(body.client)
    || !("page" in body) || (body.page !== "home" && body.page !== "catalog")
    || !("channel" in body) || !trafficChannels.some(channel => channel === body.channel)) return null;
  return {
    client_id: body.client,
    consent: { ad_user_data: "DENIED", ad_personalization: "DENIED" },
    events: [{ name: "neutral_visit", params: {
      session_id: Number(body.client.split(".")[0]), page_group: body.page, source_group: body.channel,
    } }],
  };
}
