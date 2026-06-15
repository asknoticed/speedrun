import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typescript: { ignoreBuildErrors: true },
  // Bundle data files (speedrun-directory.json + roast prompts) into the
  // serverless function payload so they resolve via process.cwd() at runtime.
  outputFileTracingIncludes: {
    "/**": ["./data/**"],
  },
};

export default nextConfig;
