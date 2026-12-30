export const PLAYBOOK = {
  id: "adhd-playbook", product: "adhd_playbook", path: "/adhd-playbook", api: "/api/books/adhd-playbook",
  title: "ADHD PLAYBOOK", subtitle: "En praktisk manual för en hjärna som fungerar annorlunda.",
  author: "Relationsvarning.se", price: 199, amountOre: 19900, filename: "ADHD-Playbook.pdf",
  cover: "/adhd-playbook/01-omslag-760.webp", width: 760, height: 633,
  description: "Fastnat i starten eller tappat bort tiden? Slå upp det som krånglar just nu och välj bland 60 övningar i en interaktiv PDF.",
} as const;

export const playbookTerms = [
  "ADHD PLAYBOOK är en digital PDF på svenska för personligt bruk. Du betalar 199 kr inklusive tillämplig moms en gång via Stripe. Inga extra avgifter eller abonnemang tillkommer.",
  "När betalningen har bekräftats får du tillgång på tacksidan och via mejl. Mejllänken gäller i 30 dagar. Spara filen på din enhet. Du behöver en kompatibel PDF-läsare för att fylla i, spara och skriva ut. Stödet varierar mellan appar.",
  "Du har normalt 14 dagars ångerrätt från avtalets ingående. När du uttryckligen begär direkt leverans och godtar att ångerrätten då upphör, förlorar du ångerrätten när leveransen påbörjas och du har fått din avtalsbekräftelse.",
  "För att ångra köpet när ångerrätt finns, få hjälp med leverans eller reklamera ett fel, mejla support@relationsvarning.se med köpdatum och mejladressen från köpet. Du kan använda Konsumentverkets ångerblankett. Vid giltig ånger betalar vi tillbaka med samma betalningssätt inom 14 dagar. Din lagstadgade reklamationsrätt gäller även efter leverans.",
];
export const deliveryConsent = "Jag godkänner köpvillkoren, begär att den digitala leveransen börjar direkt och godtar att min ångerrätt då upphör.";
export const consentVersion = "pdf-direct-v1";
