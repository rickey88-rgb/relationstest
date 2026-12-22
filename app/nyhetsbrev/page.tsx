import type { Metadata } from "next";
import Link from "next/link";
import NewsletterSignup from "../_components/NewsletterSignup";
export const metadata: Metadata = { title: "Följ Relationsvarning.se – nyhetsbrev", description: "Få guider, nya tester, böcker och utvalda erbjudanden. Frivilligt och enkelt att avsluta.", alternates: { canonical: "https://www.relationsvarning.se/nyhetsbrev" } };
export default function Page() {
  return <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
    <header className="space-y-4">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Relationsvarnings nyhetsbrev</h1>
      <p className="leading-7 text-neutral-700">Få guider, nya tester, böcker och utvalda erbjudanden om NPF, självinsikt och relationer. Prenumerationen är gratis och frivillig. Du kan avsluta den när du vill.</p>
      <Link href="/nyhetsbrev/integritet" className="underline underline-offset-4">Så hanterar vi din e-postadress</Link>
    </header>
    <NewsletterSignup source="footer" />
  </main>;
}
