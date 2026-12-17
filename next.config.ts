import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: { root: process.cwd() },
  async redirects() {
    return [
      {
        source: "/study/games/synonym",
        destination: "/study/grammar-games/synonym",
        permanent: true,
      },
    ];
  },
  outputFileTracingIncludes: { "/api/admin/catalog": ["./app/data/exams/**/*.json"] },
  // Local `next build` can run while `next dev` holds `.next`. Vercel keeps the default.
  distDir: process.env.VERCEL ? ".next" : process.env.NEXT_DIST_DIR || ".next",
};

export default nextConfig;
