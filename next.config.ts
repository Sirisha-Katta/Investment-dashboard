import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  experimental: {
    optimizeCss: true,
  },
  images: {
    domains: ["your-image-domain.com"],
  },
  eslint: {
    ignoreDuringBuilds: true, // ✅ prevents ESLint errors from blocking builds
  },
};

export default nextConfig;
