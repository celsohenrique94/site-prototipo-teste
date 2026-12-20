import type { NextConfig } from "next";
import { REDIRECIONAMENTOS } from "./src/content/redirecionamentos";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  redirects: () => REDIRECIONAMENTOS,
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
