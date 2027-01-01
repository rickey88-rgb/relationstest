import type { Metadata } from "next";
import Image from "next/image";
import { PLAYBOOK as book } from "../_lib/adhdPlaybook";
import { playbookPublicSale } from "../_lib/playbookMode.server";
import { bookCheckoutEnabled, playbookEdition } from "../_lib/overthinkingBook.server";
import { getLegalIdentity } from "../_content/legalIdentity";
import { Buy, Checkout, Reader, Sticky, Withdrawal } from "./interactive";
import s from "./page.module.css";

export const dynamic = "force-dynamic";
const url = "https://www.relationsvarning.se" + book.path;
const title = "ADHD PLAYBOOK – 60 övningar i en interaktiv ADHD-bok";
const description = "Bläddra i sex provsidor. Utforska 100 illustrerade sidor om tid, fokus och vardagskaos. Fyll i din egen ADHD-manual direkt i PDF:en. Engångsköp för 199 kr.";
const og = url + "/og.jpg";
export const metadata: Metadata = {
  title: { absolute: title }, description, alternates: { canonical: url },
  openGraph: { title, description, url, type: "website", locale: "sv_SE", images: [{ url: og, width: 1200, height: 630, alt: book.title }] },
  twitter: { card: "summary_large_image", title, description, images: [og] },
};

const chapters = [
  ["Förstå din hjärna", "Vilka mönster känner du igen i ditt eget liv?"],
  ["Startmotorn", "Gör det första steget så litet att du kan prova det direkt."],
  ["Motivation och dopamin", "Sätt ihop en meny av saker du tycker om att göra."],
  ["Fokus och hyperfokus", "Lämna en ledtråd till dig själv när du blir avbruten."],
  ["Vart fan tog tiden vägen?", "Räkna bakåt från tiden du behöver vara framme."],
  ["Känslor på hög volym", "Lägg märke till vad som händer innan du svarar."],
  ["Hjärnan med 48 öppna flikar", "Töm huvudet på papper och välj vad som kan vänta."],
  ["Vardagskaos", "Ge nycklarna en plats där du redan brukar släppa dem."],
  ["Arbete, studier och prestation", "Hitta ett sätt att avgränsa en stor uppgift."],
  ["Relationer och kommunikation", "Sätt ord på vad du behöver i en svår situation."],
  ["Energi och återhämtning", "Se vad som tar kraft och vad som faktiskt ger vila."],
  ["Bygg ditt eget ADHD-system", "Samla det som fungerar i en manual du kan använda igen."],
];

const questions = [
  ["Får jag en fysisk bok?", "Du får en digital bok på svenska. Hela boken, inklusive övningarna, ligger i en PDF på cirka 9,5 MB. Ingen fysisk bok skickas."],
  ["Hur får jag tillgång till boken?", "Efter bekräftad betalning kan du hämta boken på tacksidan. Vi skickar också en nedladdningslänk till adressen du anger i kassan. Länken gäller i 30 dagar. Spara filen på din enhet så har du kvar ditt exemplar."],
  ["Kan jag fylla i den på mobilen?", "Ja, med en PDF-läsare som kan hantera och spara formulärfält. Ladda ner filen och öppna den i en sådan app. Fyll i ett fält, spara en kopia och öppna den igen för att se att ditt svar finns kvar. Inbyggda webbläsare kan ha begränsat stöd."],
  ["Får jag skriva ut övningarna?", "Ja, för eget bruk. Skriv ut en sida i taget eller hela boken. Du kan också spara en tom kopia om du vill göra om en övning senare."],
  ["Behöver jag en diagnos eller följa programmet?", "Nej. Du kan välja en enda övning utifrån något du känner igen. Programmet är frivilligt och du kan göra uppehåll när du vill."],
  ["Vad händer om mejlet saknas?", <>Kontrollera skräpposten och <a href="/mina-sidor?bok=bibliotek#bibliotek">Mitt bibliotek</a> med samma mejladress som vid köpet. Har du betalat, undvik att köpa igen. Mejla <a href="mailto:support@relationsvarning.se">support@relationsvarning.se</a> med köpdatum så hjälper vi dig.</>],
  ["Är det ett engångsköp? Gäller ångerrätt?", "Du betalar 199 kr en gång. Ingen moms tas ut. Normalt har du 14 dagars ångerrätt. Före betalning godkänner du uttryckligen direktleverans och att ångerrätten upphör när leveransen påbörjas och du fått din avtalsbekräftelse. Du kan alltid reklamera fel."],
] as const;

function Photo({ name, alt, hero = false }: { name: string; alt: string; hero?: boolean }) {
  return <picture className={s.photo}>
    <source media="(max-width: 600px)" srcSet={book.path + "/" + name + "-760.webp"} />
    <Image unoptimized fetchPriority={hero ? "high" : "auto"} loading={hero ? "eager" : "lazy"}
      src={book.path + "/" + name + "-1440.webp"} alt={alt} width={1440}
      height={name === "03-inblick" ? 864 : name === "02-arbetsblad" ? 1350 : 1200} />
  </picture>;
}

export default function PlaybookPage() {
  const configured = bookCheckoutEnabled(playbookEdition);
  const limited = !playbookPublicSale();
  const available = configured && !limited;
  const seller = process.env.LEGAL_RESPONSIBLE_NAME?.trim() && process.env.LEGAL_BUSINESS_ADDRESS?.trim() ? getLegalIdentity() : null;
  const structured = {
    "@context": "https://schema.org", "@type": "Product", name: book.title, description: book.subtitle + " " + book.description,
    image: [url + "/01-omslag-1440.webp", url + "/03-inblick-1440.webp"], sku: book.id,
    brand: { "@type": "Brand", name: "Relationsvarning" },
    offers: { "@type": "Offer", url, price: book.price, priceCurrency: "SEK",
      availability: "https://schema.org/" + (available ? "InStock" : "OutOfStock") },
  };
  return <main className={s.page}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured) }} />
    <section className={s.hero}>
      <div className={s.head}>
        <span className={s.tag}>ADHD PLAYBOOK</span>
        <h1>Trött på att veta exakt vad du borde göra – men ändå <em>inte få det gjort?</em></h1>
      </div>
      <div className={s.heroArt}>
        <Photo hero name="01-omslag" alt="ADHD PLAYBOOK på en surfplatta med bokens lila maskot på omslaget" />
        <a href="#provsidor"><Image unoptimized src="/adhd-playbook/9.webp" alt="" width={42} height={58} />
          <Image unoptimized src="/adhd-playbook/23.webp" alt="" width={42} height={58} />
          <span>Bläddra i boken ↓</span></a>
      </div>
      <div className={s.intro}>
        <p>Du är inte ensam. När vardagens enklaste uppgifter känns orimligt svåra hjälper det sällan att höra att man borde anstränga sig mer.</p>
        <p>Därför skapade vi <strong>ADHD PLAYBOOK.</strong> En praktisk, färgstark och interaktiv handbok för en hjärna som fungerar annorlunda.</p>
        <Buy primary />
      </div>
    </section>
    <Sticky />
    <ul className={s.numbers}>{[["100","sidor"],["60","övningar"],["12","kapitel"],["30","dagars program"]].map(([n,label]) =>
      <li key={n}><b>{n}</b>{label}</li>)}</ul>
    <section className={s.block}>
      <h2>Känner du igen dig?</h2>
      <div className={s.scenes}>{[
        [2,"Du vet vad du måste göra.","Du tänker på det hela dagen. Ändå kommer du inte igång. På kvällen har du dåligt samvete för något som egentligen hade tagit tio minuter."],
        [5,"Du har gott om tid.","Ett möte klockan 15 kan göra hela förmiddagen oanvändbar. Ändå lyckas du nästan komma för sent."],
        [11,"Du har knappt gjort någonting.","Ändå är du helt slut. Ingen ser hur mycket energi du har lagt på att försöka få dig själv att fungera."],
      ].map(([n,headline,copy]) => <div key={n}>
        <Image src={book.path + "/kap" + n + ".webp"} alt="" width={500} height={250} unoptimized />
        <h3>{headline}</h3><p>{copy}</p>
      </div>)}</div>
      <p className={s.transition}>Du behöver inte ännu en person som säger åt dig att skärpa dig. Du behöver verktyg som fungerar för din hjärna.</p>
    </section>
    <section className={s.spread}>
      <div><h2>En ADHD-bok du <em>inte behöver</em> läsa färdigt.</h2>
        <p>Börja där det skaver i dag. Öppna verktygskartan, välj den mening du känner igen och tryck dig direkt till en övning.</p>
        <p>Har du redan kommit igång men tappat tråden? Hoppa över starten. Gå tillbaka till just den sidan nästa gång det händer.</p>
        <a className={s.link} href="#provsidor">Se verktygskartan ↓</a></div>
      <Photo name="03-inblick" alt="Ett urval illustrerade uppslag och övningar ur ADHD PLAYBOOK" />
    </section>
    <Reader />
    <section className={s.spread}>
      <Photo name="02-arbetsblad" alt="Exempel på ifyllbara arbetsblad från den digitala boken" />
      <div><span className={s.tag}>Interaktiv PDF</span><h2>Skriv i boken.</h2>
        <p>Hoppa mellan 12 kapitel via den klickbara innehållsförteckningen. I boken finns <strong>431 formulärfält</strong> där du kan skriva och kryssa i.</p>
        <p>Ladda ner, fyll i och spara din egen kopia i en kompatibel PDF-läsare. Stödet varierar mellan appar. Föredrar du papper kan du skriva ut dina favoritsidor.</p></div>
    </section>
    <section className={s.block}>
      <h2>12 kapitel. Var vill du börja?</h2>
      <div className={s.chapters}>{chapters.map(([name, text], i) =>
        <details key={name}><summary><span>{String(i + 1).padStart(2,"0")}</span>{name}</summary><p>{text}</p></details>)}</div>
    </section>
    <section className={s.program}><div className={s.spread}>
      <div><span className={s.tag}>Frivilligt program</span><h2>30 dagar i din takt.</h2>
        <p>Vill du slippa välja själv? Följ ett litet uppdrag i taget. Första dagen skriver du ner något du skulle vilja slippa leta efter i morgon.</p>
        <ol><li>Upptäck dina mönster</li><li>Minska friktionen</li><li>Testa praktiska strategier</li><li>Bygg ditt personliga system</li></ol>
        <p>Missat en dag? Fortsätt där du var.</p></div>
      <Photo name="04-30-dagar" alt="Det frivilliga 30-dagarsprogrammet med uppdrag från boken" />
    </div></section>
    <section className={s.audience}>
      <Image unoptimized src="/adhd-playbook/maskot.webp" width={800} height={533} alt="" />
      <div><h2>Är det här för mig?</h2>
        <p>För dig som har ADHD, funderar på om du har det eller känner igen dig i vardagen här. Du kan använda boken själv eller visa en sida för någon som du vill ska förstå dig bättre.</p>
        <p>Vill du först få en bild av hur fokus, tid och planering fungerar för dig? Prova vårt <a href="/adhd-test" className="underline underline-offset-4">ADHD-test för vuxna</a> som stöd för egen reflektion.</p>
        <p className={s.note}>Materialet är avsett för kunskap, självreflektion och praktiskt stöd. Det ersätter inte diagnostik, medicinsk bedömning eller behandling och har inte genomgått en oberoende medicinsk expertgranskning.</p></div>
    </section>
    <section className={s.offer} id="kop">
      <Photo name="01-omslag" alt="Omslaget till ADHD PLAYBOOK" />
      <div><h2>ADHD PLAYBOOK</h2><p>{book.subtitle}</p>
        <ul><li>100 illustrerade sidor på svenska</li><li>12 kapitel och 60 praktiska övningar</li><li>Verktygskarta och 431 ifyllbara fält</li><li>Frivilligt 30-dagarsprogram</li></ul>
        <Buy />
      </div>
    </section>
    <section className={s.faq}><h2>Vanliga frågor</h2>
      {questions.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}
      <Withdrawal preview={process.env.VERCEL_ENV !== "production"} />
    </section>
    <section className={s.last}>
      <div><Image unoptimized src="/adhd-playbook/kap2.webp" width={500} height={250} alt="" />
      <h2>Börja med en enda sida.</h2>
      <Buy /></div>
    </section>
    <Checkout preview={process.env.VERCEL_ENV !== "production"} available={available} limited={limited && configured} seller={seller ? [seller.name, seller.postalAddress, seller.email].join(" · ") : null} />
  </main>;
}
