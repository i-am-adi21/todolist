import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typescript: {
    ignoreBuildErrors: true, // 🚨 Ignores TypeScript build errors
  },
};

export default nextConfig;
