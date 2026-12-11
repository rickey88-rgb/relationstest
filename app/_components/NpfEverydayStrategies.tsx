import { marketText, type Market } from "../_content/market";

export default function NpfEverydayStrategies({ suggestions, className, market = "sv" }: {
  suggestions: readonly { label: string; text: string }[];
  className: string;
  market?: Market;
}) {
  return <section data-flow="card" className={className}>
    <h2 className="text-2xl font-semibold">{marketText(market, "Vardagsstrategier att prova", "Hverdagsstrategier du kan prøve")}</h2>
    {suggestions.length ? <>
      <p>{marketText(market, "Förslagen utgår från de områden du skattade högst. Prova gärna ett i en situation du känner igen och lägg märke till vad som förändras.", "Forslagene tar utgangspunkt i områdene du skåret høyest på. Prøv gjerne ett forslag i en situasjon du kjenner igjen, og legg merke til hva som endrer seg.")}</p>
      <ul className="list-disc space-y-3 pl-5">{suggestions.map(({ label, text }) => <li key={label}><strong>{label}.</strong> {text}</li>)}</ul>
    </> : <p>{marketText(market, "Inget område sticker ut i dina svar. Om du ändå vill undersöka en vardagssituation, jämför två tillfällen när den var lättare respektive svårare. Skriv ner vad som skilde dem åt, till exempel förberedelser, miljö eller tid på dagen.", "Ingen av områdene skiller seg ut i svarene dine. Hvis du likevel vil undersøke en hverdagssituasjon, sammenlign to ganger da den var lettere og vanskeligere. Skriv ned hva som var ulikt, for eksempel forberedelser, omgivelser eller tidspunkt.")}</p>}
  </section>;
}
