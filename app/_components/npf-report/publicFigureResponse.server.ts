import { constants, brotliCompressSync, gzipSync } from "node:zlib";
import type { Figure } from "./figure";
import { exportFigureSvg } from "./figureSvgExport";

export function publicFigureResponse(request: Request, figure: Figure) {
  const encodings = new Map(
    (request.headers.get("accept-encoding") ?? "").toLowerCase().split(",").map(entry => {
      const [encoding, quality] = entry.split(";").map(part => part.trim());
      return [encoding, quality?.startsWith("q=") ? Number(quality.slice(2)) : 1] as const;
    }),
  );
  const accepts = (format: string) => encodings.get(format) ?? encodings.get("*") ?? 0;
  const svg = exportFigureSvg(figure);
  const compression = accepts("br") > 0 && accepts("br") >= accepts("gzip") ? "br" : accepts("gzip") > 0 ? "gzip" : null;
  const encoded = compression === "br" ? brotliCompressSync(svg, { params: { [constants.BROTLI_PARAM_QUALITY]: 4 } })
    : compression === "gzip" ? gzipSync(svg) : null;

  return new Response(encoded ? new Uint8Array(encoded) : svg, { headers: {
    "Content-Type": "image/svg+xml; charset=utf-8",
    "Cache-Control": "public, max-age=3600",
    "CDN-Cache-Control": "public, s-maxage=3600",
    "Content-Security-Policy": "default-src 'none'; sandbox",
    "X-Content-Type-Options": "nosniff",
    "Vary": "Accept-Encoding",
    ...(compression ? { "Content-Encoding": compression } : {}),
  } });
}
