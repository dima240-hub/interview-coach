import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // `next build` also emits .next/standalone: a minimal server for the production Docker image.
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
