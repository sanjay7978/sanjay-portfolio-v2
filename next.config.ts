import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Defaults from create-next-app 16.5.1.
  cacheComponents: true,
  partialPrefetching: true,
  reactStrictMode: true,
  poweredByHeader: false,
  // The dev badge sits over the digest panel in review screenshots.
  devIndicators: false,
  // A stray package-lock.json in the home folder makes Turbopack guess the root; pin it.
  turbopack: { root: process.cwd() },
  // Security headers (docs/ARCHITECTURE.md, "Security and privacy") arrive in Phase 2.5.
};

export default nextConfig;
