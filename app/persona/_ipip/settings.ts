// Development offer. The server independently verifies the configured Stripe price.
export const offer = { sek: 79, minutes: "12–18", url: "https://www.relationsvarning.se/persona" } as const;
export const chapters = [
  "Din personlighetsprofil", "Dina 30 personlighetsfasetter", "Dina personliga styrkor",
  "Dina utvecklingsområden", "Relationer och kommunikation", "Arbetsliv och prestation",
  "Stress och återhämtning", "Personlig utveckling", "Kombinationer och kontraster",
] as const;

export const title="Persona – personlighetstest på svenska med Big Five | Relationsvarning";
export const description="Upptäck din personlighetsprofil med 120 påståenden. Se fem personlighetsdrag och utforska 30 fasetter i din personliga rapport för relationer, arbete och vardag.";
