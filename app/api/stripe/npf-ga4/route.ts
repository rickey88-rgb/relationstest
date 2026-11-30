export const runtime = "nodejs";

export async function POST(request: Request) {
  // Old Edge builds can safely stop retrying during a staged deployment.
  // The request body is discarded without processing it or contacting Google.
  return new Response(null, { status: request.headers.has("x-rv-signature") ? 204 : 400, headers: { "Cache-Control": "no-store" } });
}
