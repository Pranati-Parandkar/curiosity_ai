import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: "standalone",
  experimental: {
    proxyTimeout: 120000,
  },
};

export default nextConfig;
