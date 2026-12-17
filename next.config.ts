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
  outputFileTracingIncludes: {
    "/start": ["./app/data/exams/**/*.json"],
    "/reading/[id]": ["./app/data/exams/**/*.json"],
    "/listening/[id]": ["./app/data/exams/**/*.json"],
    "/result": ["./app/data/exams/**/*.json"],
    "/review": ["./app/data/exams/**/*.json"],
  },
  // Local `next build` can run while `next dev` holds `.next`. Vercel keeps the default.
  distDir: process.env.VERCEL ? ".next" : process.env.NEXT_DIST_DIR || ".next",
};

export default nextConfig;
