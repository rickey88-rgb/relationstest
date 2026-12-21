import type { Market } from "../../_content/market";
import type { Figure } from "../../_components/npf-report/figure";
import { signatureFigure } from "../../_components/npf-report/signature";
import { reportNumber } from "../../_components/npf-report/format";
import { audhdExamples, examplePresentation } from "../report-v2/examples";
import { doubleProfile, frequencyFigure, interactionMap, maskingFigure, neuroMap, strategyFigure } from "../report-v2/figures";
import { copy } from "../report-v2/copy";
import { editorial } from "../report-v2/editorial";

export function audhdExampleFigure(market: Market, name: string): Figure | null {
  const sample = audhdExamples.find(example => example.slug === name);
  if (!sample && !["karta", "signatur", "dubbelprofil", "friktion", "sensorik", "maskering", "strategi"].includes(name)) return null;
  const report = examplePresentation(sample ?? audhdExamples[2], market);
  const format = (number: number) => reportNumber(number, report.locale);
  if (sample || name === "karta") return neuroMap(report.axes, format);
  switch (name) {
    case "signatur": return signatureFigure(report.axes.map(axis => axis.value));
    case "dubbelprofil": return doubleProfile(report, format);
    case "friktion": return interactionMap(report.frictions);
    case "sensorik": return frequencyFigure(report.sensory, editorial[market].senses, "sensory");
    case "maskering": return maskingFigure(report.masking, editorial[market].masking);
    case "strategi": return strategyFigure(report.strategies[0].evidence, [editorial[market].start, copy[market].try, copy[market].observe]);
    default: return null;
  }
}
