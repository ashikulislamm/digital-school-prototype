import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  // Writes /student/index.html, so any plain web host can serve the demo.
  trailingSlash: true,
  // The Next.js badge would sit on top of the demo while presenting.
  devIndicators: false,
  // CLAUDE.md holds the rules for this project. Do not generate AGENTS.md beside it.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
