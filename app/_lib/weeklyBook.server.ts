import { BOOK_CATALOG, THINKING_CATALOG_BOOK } from "./bookCatalog";
import { ADHD_DELUXE_SALE_ENABLED, AUTISM_BOOK_SALE_ENABLED } from "./featureFlags";
import { bookCheckoutEnabled, liteAutismEdition, steinlerEdition } from "./overthinkingBook.server";
import { rotateWeeklyBook } from "./weeklyBookSchedule";

type SwedishBook = typeof BOOK_CATALOG[number];
const orderedBooks = [THINKING_CATALOG_BOOK, ...BOOK_CATALOG.filter(({ id }) => id !== THINKING_CATALOG_BOOK.id)];

const editorial: Record<SwedishBook["id"], { description: string; reasons: [string, string, string] }> = {
  "adhd-playbook": { description: "En interaktiv manual för vardagen.", reasons: ["100 sidor", "60 övningar", "Frivilligt program i 30 dagar"] },
  "du-tanker-sonder-dig-sjalv": {
    description: "En praktisk guide för dig som fastnar i oro, ältande och samma tankar om och om igen.",
    reasons: ["En 14-dagarsplan, steg för steg", "Sju verktyg när tankarna snurrar", "Åtta ifyllbara skrivblad"],
  },
  "lite-autism-har-val-ingen-dott-av": {
    description: "Ellie Lind skildrar livet med autism med självironi och en blick för det som ofta missas.",
    reasons: ["15 kapitel ur vardagen", "Igenkänning kring maskering och vänskap", "31 illustrationer"],
  },
  "audhd-bok": {
    description: "Handfasta sätt att få vardagen att fungera när ADHD och autism påverkar varandra.",
    reasons: ["Tio konkreta vardagsstrategier", "Stöd för fokus och återhämtning", "Arbetsblad för din egen AuDHD-karta"],
  },
  "adhd-deluxe": {
    description: "Handfasta verktyg för en vardag där det är lätt att tappa tid, energi och riktning.",
    reasons: ["28 verktyg för vardagen", "Tio ifyllbara arbetsblad", "Stöd för att komma igång och avsluta"],
  },
  "autism-bok": {
    description: "En illustrerad guide till vardagen med autism, med stöd för att förstå vilka anpassningar som hjälper.",
    reasons: ["Gör sinnesintryck begripliga", "Kartlägg energi och återhämtning", "Separat A4-häfte med arbetsblad"],
  },
  "nar-du-borjar-tvivla-pa-dig-sjalv": {
    description: "My Steinler hjälper dig sätta ord på förvirringen som kan uppstå vid manipulation i nära relationer.",
    reasons: ["15 kommenterade samtal", "Tio ifyllbara skrivblad", "Övningar för gränser och eget perspektiv"],
  },
};

function isOnSale({ id }: SwedishBook) {
  switch (id) {
    case "du-tanker-sonder-dig-sjalv": return bookCheckoutEnabled();
    case "lite-autism-har-val-ingen-dott-av": return bookCheckoutEnabled(liteAutismEdition);
    case "nar-du-borjar-tvivla-pa-dig-sjalv": return bookCheckoutEnabled(steinlerEdition);
    case "adhd-playbook": return false; // Featured separately, outside the weekly rotation.
    case "adhd-deluxe": return ADHD_DELUXE_SALE_ENABLED;
    case "autism-bok": return AUTISM_BOOK_SALE_ENABLED;
    case "audhd-bok": return true; // The existing product page always offers the standard Payment Link.
  }
}

export function weeklyBook(now: Date) {
  // Start must be a Monday (YYYY-MM-DD). Override is Monday=catalogue-id for that week only.
  const selection = rotateWeeklyBook(orderedBooks.filter(isOnSale), now, {
    start: process.env.WEEKLY_BOOK_ROTATION_START,
    override: process.env.WEEKLY_BOOK_OVERRIDE,
  });
  // The protected design preview can display a title without production checkout credentials.
  const preview = process.env.VERCEL_ENV === "preview"
    ? orderedBooks.find(({ id }) => id === process.env.WEEKLY_BOOK_VISUAL_PREVIEW)
    : undefined;
  const book = preview ?? selection.book;
  if (!book) return;

  return {
    id: book.id,
    productId: "product" in book ? book.product : book.id,
    title: book.title,
    author: book.author,
    price: book.price,
    path: book.path,
    image: book.id === "lite-autism-har-val-ingen-dott-av"
      ? book.productMockup
      : { src: book.cover, width: book.width, height: book.height },
    ...editorial[book.id],
    week: selection.key,
    nextMonday: selection.nextMonday,
  };
}
