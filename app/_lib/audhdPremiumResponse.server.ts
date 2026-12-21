import { NextResponse } from "next/server";
import type { Market } from "../_content/market";
import { buildAudhdPresentation } from "../audhd-test/report-v2/presentation";
import type { AudhdCheckoutAnswers } from "./audhdCheckoutAttempt.server";

/** Call with the answer set bound to a verified entitlement. */
export function audhdPremiumResponse(answers: AudhdCheckoutAnswers, market: Market) {
  return NextResponse.json({
    restored: true,
    answers,
    presentation: buildAudhdPresentation(answers.answers, answers.contextAnswers, market),
  }, { headers: {
    "Cache-Control": "private, no-store",
    "Referrer-Policy": "no-referrer",
    "X-Content-Type-Options": "nosniff",
    Vary: "Cookie",
  } });
}
