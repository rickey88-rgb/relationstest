import "server-only";
import { randomUUID } from "node:crypto";
import { db, attempt, bindCheckout } from "../../_lib/testAccounts/store.server";
import { context, seal, unseal, secretHash, matchesSecret } from "../../_lib/testAccounts/crypto.server";
import { active } from "../../_lib/testAccounts/service.server";
import { accountErasureIdentity, assertErasureJournalAvailable } from "../../_lib/accountErasureJournal.server";
import { paymentConfig, stripeClient } from "../../_lib/testAccounts/payment.server";
import { configuredPriceIdsForProduct } from "../../_lib/paymentProductCatalog.server";
import { guestProcessingConsentVersion } from "../../_lib/testAccounts/consent";
import { directPortalEnabled } from "../../_lib/testAccounts/directPublic";
import { VERSION, PRICE, type Report } from "./types";
import type { Session } from "./session";
import { score } from "./scoring.server";
import { orderVersion, presentationVersion } from "./order";
import { commerceEnabled } from "./engine.server";
export class CheckoutExpired extends Error { constructor(){super("Checkout expired");} }
export function openIqPurchase(data:unknown):Report {
 const envelope=data as {questionVersion?:string;reportVersion?:string;report?:Report;guestConsent?:{version:string;acceptedAt:string}};
 if(!envelope?.report||envelope?.questionVersion!==VERSION.questions||!["iq2-report-1","iq2-report-2"].includes(envelope.reportVersion??"")||envelope.report?.version.report!==envelope.reportVersion||envelope.report.example||envelope.report.axes.length!==6||envelope.guestConsent?.version!==guestProcessingConsentVersion||!Number.isFinite(Date.parse(envelope.guestConsent.acceptedAt)))throw Error("Report unavailable");
 // The encrypted snapshot is immutable: no recalculation with today's model.
 return envelope.report;
}
export async function createIqCheckout(session:Session,origin:string){
 if(!commerceEnabled()||!session.finished||!session.checkout||!session.checkoutSecret)throw Error("Checkout unavailable");
 const original=session.result??score(session.answers);const report=session.result??{...original,version:{...original.version,order:orderVersion(session.versions),presentation:presentationVersion(session.versions)}};if(report.limited||report.iq===null)throw Error("Report unavailable");active();await assertErasureJournalAvailable();
 const config=paymentConfig("iq_test"),stripe=stripeClient(),price=await stripe.prices.retrieve(config.price);
 const product=typeof price.product==="string"?await stripe.products.retrieve(price.product):price.product;
 if(!price.active||!price.livemode||price.type!=="one_time"||price.unit_amount!==PRICE*100||price.currency!=="sek"||product.deleted||!product.active||!configuredPriceIdsForProduct("iq_test").includes(price.id))throw Error("Incorrect IQ price");
 const row={product:"iq_test",question_version:VERSION.questions,report_version:VERSION.report};
 const envelope={questionVersion:VERSION.questions,reportVersion:VERSION.report,report,answers:[],guestConsent:{version:guestProcessingConsentVersion,acceptedAt:new Date().toISOString()}};
 const ciphertext=seal(envelope,context(row,session.checkout));openIqPurchase(unseal(ciphertext,context(row,session.checkout)));
 await db()`insert into public.test_account_attempts(id,analysis_id,product,question_version,report_version,browser_hash,journal_identity,ciphertext,price_id,live_mode,expires_at)
 values(${session.checkout},${randomUUID()},'iq_test',${VERSION.questions},${VERSION.report},${secretHash(session.checkoutSecret)},${accountErasureIdentity()},${ciphertext},${config.price},true,now()+interval '7 days') on conflict(id) do nothing`;
 const existing=await attempt(session.checkout);if(!existing||!matchesSecret(session.checkoutSecret,existing.browser_hash)||existing.question_version!==VERSION.questions)throw Error("Purchase unavailable");
 if(existing.session_id){const previous=await stripe.checkout.sessions.retrieve(existing.session_id);if(previous.status==="open"&&previous.url)return previous.url;if(previous.status==="expired")throw new CheckoutExpired();throw Error("Checkout already completed");}
 const metadata={rv_flow:"direct_customer_v1",rv_product:"iq_test",rv_question_version:VERSION.questions,rv_report_version:VERSION.report};
 const success=process.env.SB_REGION!==undefined||process.env.IQ2_EDGE_RUNTIME==="true"||directPortalEnabled()?`${origin}/mina-sidor#attempt=${session.checkout}`:`${origin}/mina-sidor/gast/iq/${session.checkout}`;
 const checkout=await stripe.checkout.sessions.create({mode:"payment",client_reference_id:"ta:"+session.checkout,metadata,payment_intent_data:{metadata},line_items:[{price:config.price,quantity:1}],allow_promotion_codes:false,success_url:success,cancel_url:`${origin}/iq-test/test?checkout=cancelled`,expires_at:Math.floor((session.checkoutCreatedAt??session.deadline)/1000)+3600},{idempotencyKey:"iq2-checkout:"+session.checkout});
 if(!checkout.livemode||!checkout.url||new URL(checkout.url).origin!=="https://checkout.stripe.com")throw Error("Checkout unavailable");
 try{await bindCheckout(session.checkout,checkout.id);}catch{if((await attempt(session.checkout))?.session_id!==checkout.id)throw Error("Checkout unavailable");}return checkout.url;
}
