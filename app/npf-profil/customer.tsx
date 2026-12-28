import Image from "next/image";
import Link from "next/link";
import type { Ref } from "react";
import NpfLandingLink from "../_components/NpfLandingLink";
import NpfStartArrow from "../_components/NpfStartArrow";
import PaywallCheckoutCTA from "../_components/PaywallCheckoutCTA";
import { npfCurrentPrice } from "../_content/npfPricing";
import styles from "../audhd-test/customer/customer.module.css";
import local from "./npf.module.css";
import { previewFigure, previewUrl, products, type Product } from "./config";

const exhibits = {
  adhd: [
    ["exekutiv", "Exekutiva funktioner", "Se dina svar om att prioritera, planera, börja och hålla ihop en uppgift."],
    ["fokus", "Uppmärksamhet", "Jämför fokus när du lyssnar, läser och arbetar med något länge."],
    ["tempo", "Impulser och inre tempo", "Följ mönster kring snabba beslut, avbrott, rastlöshet och stimulans."],
  ],
  autism: [
    ["socialt", "Social kommunikation och anpassning", "Se dina svar om aktiv tolkning, social energi och kompensationsstrategier."],
    ["sensorik", "Sensorisk profil", "Kartlägg ljud, samlade sinnesintryck, miljöer och återhämtning."],
    ["omstallning", "Rutiner och flexibilitet", "Se hur tydliga planer och tid för omställning påverkar din upplevelse."],
  ],
} as const;

export function NpfFigureImage({ product, name, alt = "", profile, eager = false }: { product: Product; name: string; alt?: string; profile?: string; eager?: boolean }) {
  return <Image src={previewFigure(product, name, profile)} alt={alt} fill unoptimized loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "low"} className={styles.reportImage} />;
}
function NpfPages({ product, href }: { product: Product; href: string }) {
  return <Link className={styles.pageStack} href={href} prefetch={false} aria-label="Öppna hela exempelrapporten">
    {["funktion", "karta", "omslag"].map((item, index) => <Image src={`/npf-report-preview/${product}-${item}.jpg`} key={item} width={683} height={965}
      loading="lazy" fetchPriority="low" sizes="(max-width: 700px) 140px, 218px" alt={["Funktionsprofil", "Neurokarta", "Rapportomslag"][index]} />)}
  </Link>;
}
function cost(product: Product) {
  return (npfCurrentPrice(products[product].id)?.amount ?? 7900) / 100;
}

export function NpfProductLanding({ product }: { product: Product }) {
  const data = products[product], test = data.path + "/test", demo = previewUrl(product), example = previewUrl(product, data.featured);
  const featured = data.profiles[0][1];
  return <div className={styles.product}>
    <section className={styles.hero} aria-labelledby="npf-test-title">
      <div className={styles.heroText}><p className={styles.eyebrow}>Nästa generations NPF-tester</p>
        <h1 id="npf-test-title">{data.brand === "ADHD" ? "ADHD-test för vuxna" : "Autismtest för vuxna"}</h1>
        <p className={styles.heroPromise}>{data.hero}</p>
        <p>{data.lead}</p>
        <div className={styles.actions}>
          <NpfLandingLink href={test} source={data.path} action="test_start" className={styles.primary}>Starta testet <NpfStartArrow /></NpfLandingLink>
          <NpfLandingLink href={demo} source={data.path} action="why_relationsvarning" className={styles.secondary}>Inte övertygad? →</NpfLandingLink>
        </div><small>För vuxna · 30 frågor · Kostnadsfri personlig förhandsvisning · Fullständig rapport {cost(product)} SEK (engångsköp)</small>
      </div>
      <Link href={example} prefetch={false} className={styles.heroArt} aria-label={"Öppna den fiktiva profilen " + featured}>
        <div className={styles.heroGraphic}><NpfFigureImage product={product} name="signatur" alt={"Neurosignatur för " + featured} eager /></div>
        <div className={styles.artLabel}><span>Ur exempelrapporten</span><strong>{featured} ↗</strong></div>
      </Link>
    </section>
    <section className={styles.proof} aria-labelledby="npf-depth">
      <h2 id="npf-depth">{data.focus}</h2>
      <dl>
        <div><dt>30</dt><dd>Frågor förankrade i konkreta erfarenheter i vuxenlivet.</dd></div>
        <div><dt>6</dt><dd>Delområden med egna grafiska skalor, tolkningar och svar att följa tillbaka till frågan.</dd></div>
        <div><dt>Samspel</dt><dd>Rapportmotorn prövar kombinationer och föreslår vardagsstrategier utifrån dina svar.</dd></div>
      </dl>
    </section>
    <section id="rapport" className={`${styles.gallery} ${local.productGallery}`} aria-labelledby="npf-gallery">
      <div className={styles.sectionIntro}><h2 id="npf-gallery">Upptäck din neuroprofil</h2><p>Figurer från den fiktiva profilen {featured}.</p></div>
      {[
        ["karta", "Neurokartan", "Sex delområden i en gemensam karta. Välj ett område i den digitala rapporten och se vilka svar som formar det."],
        ["dimensioner", "Dimensionsprofilerna", "Jämför de sex områdena och fördjupa dig i varje skala och dess underlag."],
        ...exhibits[product],
        ["kombinationer", "Personliga kombinationer", "Följ förbindelserna från relevanta svar till en konkret insikt."],
        ["strategier", "Strategikartan", "Prova ett steg som passar din vardag, med något konkret att följa upp."],
      ].map(([name, title, lead]) => <figure key={name} data-figure={name} className={styles.exhibit}>
        <NpfFigureImage product={product} name={name} alt={title + " för den fiktiva profilen " + featured} />
        <figcaption><h3>{title}</h3><p>{lead}</p></figcaption>
      </figure>)}
    </section>
    <section className={styles.reportFeature} aria-labelledby="npf-report-title">
      <div><h2 id="npf-report-title">Din personliga rapport</h2><p>Utforska kartorna, öppna fördjupningarna och följ en insikt tillbaka till frågorna. Ladda ned hela den formgivna rapporten när du vill läsa vidare eller ta med den till ett samtal.</p>
        <p className={styles.reportTerms}>Digital rapport och PDF <span>·</span> {cost(product)} SEK <span>·</span> Engångsbetalning</p>
        <div className={styles.actions}>
          <NpfLandingLink href={example} source={data.path} action="report_example" className={styles.primary}>Öppna exempelrapporten ↗</NpfLandingLink>
          <Link className={styles.secondary} href={test}>Starta testet</Link>
        </div>
      </div>
      <NpfPages product={product} href={example} />
    </section>
  </div>;
}

export function NpfFreeSummary({ indicator, index, resultRef, heading }: { indicator: string; index: number; resultRef: Ref<HTMLElement>; heading: Ref<HTMLHeadingElement> }) {
  const copy = index === 0 ? "Du valde det lägsta svarsalternativet i alla fem mönsterområden. Du känner sällan igen erfarenheterna som de frågorna beskriver."
    : index < 25 ? "I dina svar återkommer erfarenheterna sällan sett över de fem mönsterområdena. Enskilda situationer kan fortfarande vara betydelsefulla."
    : index < 45 ? "Du känner igen en del av det som frågorna beskriver. Sett över svaren som helhet framträder mönstret i begränsad omfattning."
    : index < 65 ? "Flera av erfarenheterna återkommer i dina svar. Helheten visar ett måttligt mönster i det frågorna tar upp."
    : index < 80 ? "Du känner igen många av erfarenheterna som frågorna beskriver. De återkommer tillräckligt ofta för att ge ett tydligt samlat mönster."
    : "Du känner ofta igen erfarenheterna i frågorna. Många återkommande svar ger ett starkt samlat mönster.";
  return <section data-flow="free-result" data-nosnippet ref={resultRef} aria-labelledby="result-heading" className="mt-8 space-y-4 rounded-2xl border border-[#CFD9E7] bg-white p-5 leading-7 text-[#0B192C] sm:p-7">
    <h2 id="result-heading" ref={heading} tabIndex={-1} className="text-2xl font-semibold outline-none">Ditt kostnadsfria resultat</h2>
    <div className={styles.resultMarker}><p className={styles.eyebrow}>Övergripande svarsmönster</p><strong>{indicator}</strong></div>
    <p>{copy}</p><p className="text-sm text-neutral-700">Resultatet sammanfattar din självskattning och kan inte användas för diagnos.</p>
  </section>;
}
export function NpfProfileOffer({ product, offerRef, checkout, pending, unavailable }: { product: Product; offerRef: Ref<HTMLElement>; checkout: () => void; pending: boolean; unavailable: boolean }) {
  return <section data-flow="premium-offer" id="betalvagg" aria-labelledby="premium-heading" ref={offerRef} className={styles.offer} aria-busy={pending}>
    <header className={styles.offerHeader}><p className={styles.eyebrow}>{products[product].brand} · Personlig premiumrapport</p>
      <h2 id="premium-heading">Upptäck hela din personliga neuroprofil</h2>
      <p>Förstå hur dina individuella svar hänger samman, vilka situationer som framträder och vilka strategier som kan passa dig.</p></header>
    <div className={styles.offerBody}>
      <ul><li>Övergripande svarsmönster och personlig tolkning</li><li>Individuell neurosignatur, neurokarta och sex dimensionsprofiler</li>
        <li>{exhibits[product].map(([, title]) => title.toLocaleLowerCase("sv-SE")).join(" · ")}</li>
        <li>Personliga kombinationer och vardagsstrategier med koppling till dina svar</li><li>Interaktiv rapport och nedladdningsbar PDF</li></ul>
      <div className={styles.offerPrice}><strong>{cost(product)} SEK</strong><span>Engångsbetalning · Ingen prenumeration · Tillgång efter betalning</span></div>
      <PaywallCheckoutCTA onClick={checkout} pending={pending} label={pending ? "Öppnar betalningen…" : `Lås upp min neuroprofil · ${cost(product)} SEK`} trustText="Säker betalning via Stripe" />
      {unavailable && <p className="mt-3 rounded-xl bg-[#f7e5cd] p-3 text-[#563923]" role="alert">Betalningen kunde inte starta. Dina svar finns kvar.</p>}
      <p className="mt-4 text-sm"><Link href={previewUrl(product)}>Utforska tre exempelrapporter ↗</Link></p>
      <p className="mt-4 text-sm"><Link href="/mina-sidor">Öppna eller återställ ett tidigare köp</Link></p>
    </div>
    <figure><div className={styles.offerMedia}><span><NpfFigureImage product={product} name="signatur" alt="Fiktiv neurosignatur" /></span>
      <span><NpfFigureImage product={product} name="karta" alt="Fiktiv neurokarta med sex delområden" /></span></div>
      <figcaption className="px-4 py-3 text-center text-xs text-[#B8C9DF]">Ur exempelprofilen {products[product].profiles[0][1]}</figcaption></figure>
  </section>;
}
