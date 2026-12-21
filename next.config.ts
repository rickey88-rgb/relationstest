import type { NextConfig } from "next";

const npfTestRoutes = ["/adhd-test/test", "/autism-test/test", "/audhd-test/test", "/no/audhd-test/test"];
const npfExampleRoutes = ["/adhd-test/exempel", "/autism-test/exempel", "/audhd-test/exempel", "/no/audhd-test/eksempel"];
const npfDevelopmentRoutes = ["/adhd-test/dev-kassa", "/autism-test/dev-kassa", "/audhd-test/dev-kassa", "/no/audhd-test/dev-kassa", "/audhd-test/dev-rapport", "/no/audhd-test/dev-rapport"];
const privateNpfHeaders = [{ key: "Cache-Control", value: "private, no-store" }, { key: "Referrer-Policy", value: "same-origin" }];

const nextConfig: NextConfig = {
  // The development-only PGlite lab uses native Node/WASM package loading.
  serverExternalPackages: ["@electric-sql/pglite"],
  async redirects() {
    return [
      {
        source: "/autism",
        destination: "/autism-test",
        permanent: true,
      },
      {
        source: "/audhdtest",
        destination: "/audhd-test",
        permanent: true,
      },
      {
        source: "/adhd",
        destination: "/adhd-test",
        permanent: true,
      },
      {
        source: "/adhdtest",
        destination: "/adhd-test",
        permanent: true,
      },
      {
        source: "/autismtest",
        destination: "/autism-test",
        permanent: true,
      },
      {
        source: "/autsim-test",
        destination: "/autism-test",
        permanent: true,
      },
      {
        source: "/audhd-bok/tack/klar",
        destination: "/audhd-bok/tack",
        permanent: true,
      },
    ];
  },
  async headers() {
    const noindex = { key: "X-Robots-Tag", value: "noindex, follow" };
    const doNotIndexOrFollow = { key: "X-Robots-Tag", value: "noindex, nofollow" };
    return [
      ...npfTestRoutes.map(source => ({ source, headers: [noindex, ...privateNpfHeaders] })),
      ...npfExampleRoutes.map(source => ({ source, headers: [noindex] })),
      ...npfDevelopmentRoutes.map(source => ({ source, headers: [doNotIndexOrFollow, ...privateNpfHeaders] })),
      {
        source: "/no/hjernen-i-kryssild/leseprove.pdf",
        headers: [{ key: "X-Robots-Tag", value: "noindex, follow" }],
      },
      {
        source: "/no/hjernen-i-kryssild/takk",
        headers: [
          { key: "Cache-Control", value: "private, no-store" },
          { key: "Referrer-Policy", value: "no-referrer" },
        ],
      },
      {
        source: "/seo-images/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/mina-sidor/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "private, no-store, max-age=0, must-revalidate",
          },
          {
            key: "Pragma",
            value: "no-cache",
          },
          {
            key: "Referrer-Policy",
            value: "no-referrer",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
