// Development offer. The server independently verifies the configured Stripe price.
export const offer = { sek: 79, minutes: "12–18", url: "https://www.relationsvarning.se/persona" } as const;
export const chapters = [
  "Din personlighetsprofil", "Dina 30 personlighetsfasetter", "Dina personliga styrkor",
  "Dina utvecklingsområden", "Relationer och kommunikation", "Arbetsliv och prestation",
  "Stress och återhämtning", "Personlig utveckling", "Kombinationer och kontraster",
] as const;

export const title="Personlighetstest på svenska – Big Five, gratis grundresultat";
export const description="Gör Persona, ett Big Five-personlighetstest på svenska med 120 påståenden, fem dimensioner och 30 fasetter. Gratis grundresultat; frivillig premiumrapport för 79 kr.";
