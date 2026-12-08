import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

// Cache Components y partialPrefetching no son compatibles con `output: "export"`,
// por eso están desactivados.
export default function config(phase: string): NextConfig {
  const nextConfig: NextConfig = {
    output: "export",
    trailingSlash: true,
    experimental: {
      agentFeedback: true,
    },
    turbopack: {
      rules: {
        "*.css": {
          loaders: ["@tailwindcss/turbopack"],
          as: "*.css",
        },
      },
    },
  };

  // Los rewrites no existen en la exportación estática: solo se declaran en dev.
  const gateway = process.env.API_GATEWAY_URL;
  if (phase === PHASE_DEVELOPMENT_SERVER && gateway) {
    nextConfig.rewrites = async () => [
      { source: "/api/:path*", destination: `${gateway.replace(/\/+$/, "")}/:path*` },
    ];
  }

  return nextConfig;
}
