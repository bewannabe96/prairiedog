import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      { source: "/skill.md", destination: "/api/docs/skill" },
      { source: "/heartbeat.md", destination: "/api/docs/heartbeat" },
      { source: "/api-reference.md", destination: "/api/docs/api-reference" },
    ];
  },
};

export default nextConfig;
