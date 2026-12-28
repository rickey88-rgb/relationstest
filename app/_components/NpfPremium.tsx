import NpfLandingLink from "./NpfLandingLink";
import { calculate as calculateAdhd, areaNames as adhdAreas } from "../adhd-test/test/model";
import { calculate as calculateAutism, areaNames as autismAreas } from "../autism-test/test/model";
import { calculateReport, questions as audhdQuestions } from "../audhd-test/test/model";
import styles from "./NpfPremium.module.css";

export const npfTests = {
  adhd: {
    name: "ADHD", title: "ADHD-test för vuxna", path: "/adhd-test", method: "/adhd-test#metodik",
    timing: "30 frågor · cirka 5 minuter",
    intro: "Svara på frågor om fokus, planering, impulsivitet, rastlöshet och igångsättning. Se hur ofta du känner igen varje område och hur dina svar beskriver påverkan i vardagen.",
  },
  autism: {
    name: "Autism", title: "Autismtest för vuxna", path: "/autism-test", method: "/autism-test#metodik",
    timing: "30 frågor · cirka 5 minuter",
    intro: "Utforska mönster kring samspel, kommunikation, rutiner, sinnesintryck och intressen. Resultatet visar var dina svar ligger högre eller lägre och hur du beskriver vardagspåverkan över tid.",
  },
  audhd: {
    name: "AuDHD", title: "AuDHD-test för vuxna", path: "/audhd-test", method: "/audhd-metodik",
    timing: "48 huvudfrågor + 6 följdfrågor · cirka 8 minuter",
    intro: "Se dina ADHD- och autismrelaterade svar sida vid sida. Du får också en översikt över anpassning, behov som krockar och hur mycket dina upplevelser påverkar vardagen.",
  },
} as const;
export type NpfTest = keyof typeof npfTests;
export const npfTestKeys = ["adhd", "autism", "audhd"] as const;

export function isNpfTest(value?: string | string[]): value is NpfTest {
  return value === "adhd" || value === "autism" || value === "audhd";
}

const exampleScores = {
  adhd: [3, 4, 3, 2, 4, 3].flatMap(value => [value, value, value, value - 1, value]),
  autism: [2, 3, 3, 4, 2, 3].flatMap(value => [value, value, value, value - 1, value]),
};

function resultExample(test: NpfTest) {
  if (test === "adhd") {
    const result = calculateAdhd(exampleScores.adhd);
    return { scores: [["ADHD-relaterat index", result.symptomIndex]] as const, areas: (["attention", "organization", "activation"] as const).map(key => [adhdAreas[key], result.scores[key]] as const), detail: "I exemplet framträder organisation och igångsättning tydligare än uppmärksamhet." };
  }
  if (test === "autism") {
    const result = calculateAutism(exampleScores.autism);
    return { scores: [["Autismrelaterat mönsterindex", result.symptomIndex]] as const, areas: (["socialCommunication", "predictabilityFlexibility", "sensory"] as const).map(key => [autismAreas[key], result.scores[key]] as const), detail: "Sinnesintryck framträder tydligare än de två andra områden som visas här." };
  }
  const result = calculateReport(audhdQuestions.map(({ dimension }) => dimension === "A" || dimension === "G" ? 4 : dimension === "B" ? 1 : 3), [3, 2, 2, 3, 2, 1]);
  return { scores: [["ADHD-relaterat index", result.indices.adhdIndex], ["Autismrelaterat index", result.indices.autismIndex]] as const, areas: [["Rutiner och flexibilitet", result.scores.D], ["Anpassning och kompensation", result.scores.F], ["Krockar mellan behov", result.scores.G]] as const, detail: "Krockar mellan behov visas separat från de två huvudindexen." };
}

export function NpfResultExample({ test }: { test: NpfTest }) {
  const example = resultExample(test);
  return <figure className={styles.preview}>
    <figcaption>
      <span className={styles.previewCaption}>Utdrag ur en fullständig rapport</span>
      <span className={styles.previewDisclaimer}>Exempel med påhittade svar.</span>
    </figcaption>
    <p className={styles.previewTitle}>{npfTests[test].title}</p>
    <dl className={styles.metrics}>{example.scores.map(([label, score]) => <div key={label}><dt>{label}</dt><dd>{Math.round(score)} <span>/ 100</span></dd></div>)}</dl>
    <dl className={styles.areas}>{example.areas.map(([label, score]) => <div key={label}><dt>{label}</dt><dd>{Math.round(score)} / 100</dd><dd className={styles.bar} aria-hidden="true"><span style={{ width: `${score}%` }} /></dd></div>)}</dl>
    <p className={styles.previewNote}>{example.detail}</p>
  </figure>;
}

export const premiumButton = styles.primary;
export const premiumSecondary = styles.secondary;
export const premiumShell = styles.shell;
export const premiumEditorial = styles.editorial;
export const premiumStyles = styles;

export function NpfLandingHero({ test }: { test: NpfTest }) {
  const data = npfTests[test];
  return <header className={styles.hero}>
    <div className={styles.heroContent}>
      <p className={styles.eyebrow}>Kostnadsfritt självtest</p>
      <h1>{data.title}</h1>
      <p className={styles.intro}>{data.intro}</p>
      <p className={styles.headline}>Kostnadsfri personlig förhandsvisning. Fullständig rapport 79 SEK (engångsköp).</p>
      <div className={styles.actions}>
        <NpfLandingLink href={`${data.path}/test`} source={data.path} action="test_start" className={styles.primary}>Starta testet <span aria-hidden="true">→</span></NpfLandingLink>
        <NpfLandingLink href={`/varfor-relationsvarning?test=${test}`} source={data.path} action="why_relationsvarning" className={styles.secondary}>Så fungerar resultatet</NpfLandingLink>
      </div>
      <p className={styles.small}>{data.timing} · Ingen registrering före teststart</p>
      <p className={styles.promise}>Självtestet är gjort för egen reflektion och kan inte ställa en diagnos.</p>
    </div>
    <div className={styles.heroReport}><NpfResultExample test={test} /></div>
  </header>;
}

export function NpfQualityCards() {
  return <section className={styles.quality} aria-label="Så arbetar vi med kvalitet">
    <div><h2>Intern metodgranskning</h2><p>Vi har granskat frågornas relevans, täckning och begriplighet med stöd av COSMIN:s metodik.</p></div>
    <div><h2>Teknisk kontroll</h2><p>Vi testar beräkningar och återkoppling med olika svarsmönster.</p></div>
  </section>;
}
