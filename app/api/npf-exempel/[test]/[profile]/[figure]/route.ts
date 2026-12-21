import { publicFigureResponse } from "../../../../../_components/npf-report/publicFigureResponse.server";
import { isNpfProduct, products } from "../../../../../npf-profil/config";
import { sampleFigure } from "../../../../../npf-profil/figures";
import { npfExamples } from "../../../../../npf-profil/presentation";

export async function GET(request: Request, { params }: { params: Promise<{ test: string; profile: string; figure: string }> }) {
  const { test, profile, figure } = await params;
  if (!isNpfProduct(test) || !products[test].profiles.some(([slug]) => slug === profile)) return new Response(null, { status: 404 });
  const sample = npfExamples(test).find(example => example.slug === profile);
  const chart = sample && sampleFigure(sample.report, figure);
  if (!chart) return new Response(null, { status: 404 });
  return publicFigureResponse(request, chart);
}
