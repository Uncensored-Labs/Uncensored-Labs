import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {"/api/chat":["./engine/run.mjs","./engine/dist/**/*"]},
  agentRules: false,
  poweredByHeader: false,
  experimental: {
    optimizePackageImports: ["@phosphor-icons/react", "motion"],
  },
};

export default nextConfig;
