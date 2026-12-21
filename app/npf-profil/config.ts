export const products = {
  adhd: {
    title: "ADHD-testet", brand: "ADHD", path: "/adhd-test", id: "adhd_test",
    hero: "Har du ADHD utan att veta om det?",
    lead: "Undrar du om du har ADHD? Gör vårt omfattande självtest och upptäck hur tydligt dina svar överensstämmer med vanliga ADHD-drag. Få en personlig neuroprofil och en djupare förståelse för hur du fungerar.",
    focus: "Från första steget till sista detaljen",
    featured: "struktur-och-igangsattning",
    profiles: [
      ["struktur-och-igangsattning", "Struktur och igångsättning", "Planering och tid kräver mer stöd när uppgiften väl ska börja."],
      ["tempo-och-impulser", "Tempo och impulser", "Rastlöshet och snabba reaktioner framträder tydligare än organisation."],
      ["fokus-och-vardagskrav", "Fokus och vardagskrav", "Flera områden syns samtidigt, med tydlig belastning i vardagen."],
    ],
  },
  autism: {
    title: "Autismtestet", brand: "Autism", path: "/autism-test", id: "autism_test",
    hero: "Har du autism utan att veta om det?",
    lead: "Undrar du om du befinner dig på autismspektrumet? Gör vårt omfattande självtest och upptäck hur tydligt dina svar överensstämmer med vanliga autistiska drag. Få en personlig neuroprofil och en djupare förståelse för hur du fungerar.",
    focus: "Från social tolkning till sinnesintryck",
    featured: "intryck-och-omstallning",
    profiles: [
      ["intryck-och-omstallning", "Intryck och omställning", "Sinnesintryck och ändrade planer präglar svaren mer än socialt samspel."],
      ["social-tolkning-och-anpassning", "Social tolkning och anpassning", "Outtalade signaler, social energi och kompensation framträder."],
      ["fordjupning-och-vaxling", "Fördjupning och växling", "Starka intressen och behov av omställning syns samtidigt."],
    ],
  },
} as const;
export type Product = keyof typeof products;
export const isNpfProduct = (value: string): value is Product => Object.hasOwn(products, value);
export function npfProfileProduct(id: string): Product | null {
  return id === "adhd_test" ? "adhd" : id === "autism_test" ? "autism" : null;
}
export function previewUrl(product: Product, profile?: string) {
  return products[product].path + "/exempel" + (profile ? "?profil=" + encodeURIComponent(profile) : "");
}
export function previewFigure(product: Product, figure: string, profile: string = products[product].featured) {
  return `/api/npf-exempel/${product}/${profile}/${figure}`;
}
export const npfLocalReview = process.env.NODE_ENV === "development"
  && (process.env.NEXT_PUBLIC_AUDHD_LOCAL_CHECKOUT === "true" || process.env.NEXT_PUBLIC_NPF_LOCAL_CHECKOUT === "true");
