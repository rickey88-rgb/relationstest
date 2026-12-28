import type { Ref } from "react";
import { marketText, type Market } from "../_content/market";
import type { npfPreview } from "../_lib/npfPreview";
import styles from "../audhd-test/customer/customer.module.css";

export default function NpfPreviewCard({ preview, resultRef, heading, market = "sv" }: {
  preview: ReturnType<typeof npfPreview>;
  resultRef: Ref<HTMLElement>;
  heading?: Ref<HTMLHeadingElement>;
  market?: Market;
}) {
  const t = (sv: string, nb: string) => marketText(market, sv, nb);
  return <section data-flow="free-result" data-nosnippet ref={resultRef} aria-labelledby="result-heading" className="mt-8 space-y-4 rounded-2xl border border-[#CFD9E7] bg-white p-5 leading-7 text-[#0B192C] sm:p-7">
    <p className="text-sm font-semibold text-[#176148]">{t("✓ Testet slutfört", "✓ Testen er fullført")}</p>
    <h2 id="result-heading" ref={heading} tabIndex={-1} className="text-2xl font-semibold outline-none sm:text-3xl">{t("Din personliga neuroprofil", "Din personlige nevroprofil")}</h2>
    <div className={styles.resultMarker}><p className={styles.eyebrow}>{t("Din kostnadsfria förhandsvisning", "Din gratis forhåndsvisning")}</p><strong>{preview.title}</strong></div>
    <p>{preview.observation}</p>
    <p className="text-sm leading-6 text-neutral-700">{t("Förhandsvisningen beskriver två av dina svar, inte hela svarsmönstret. Den fullständiga rapporten sammanställer alla dina svar. Självskattningen kan inte användas för diagnos.", "Forhåndsvisningen beskriver to av svarene dine, ikke hele svarmønsteret. Den fullstendige rapporten sammenstiller alle svarene. Egenvurderingen kan ikke brukes til å stille en diagnose.")}</p>
  </section>;
}
