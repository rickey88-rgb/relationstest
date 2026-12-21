import { publicFigureResponse } from "../../../_components/npf-report/publicFigureResponse.server";
import { audhdExampleFigure } from "../../../audhd-test/customer/examples.server";
import { checkoutMarket } from "../../../_content/market";

export async function GET(request: Request, { params }: { params: Promise<{ figure: string }> }) {
  const { figure } = await params;
  const example = audhdExampleFigure(checkoutMarket(request), figure);
  if (!example) return new Response(null, { status: 404 });
  return publicFigureResponse(request, example);
}
