import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  /* config options here */
  // Pin the workspace root explicitly — the home directory a few levels up
  // has an unrelated package-lock.json that Turbopack otherwise infers as
  // the root, which breaks path resolution.
  turbopack: {
    root: path.join(__dirname),
  },
  // Emits a self-contained .next/standalone/server.js with only the
  // dependencies the app actually needs — production runs this directly
  // under systemd (see docs/deployment.md) instead of the heavier `next
  // start` CLI wrapper. NOTE: standalone output does NOT copy public/ or
  // .next/static/ — the build/deploy step must do that manually (see the
  // CD workflow), or CSS/images/assets 404 in prod while dev looks fine.
  output: "standalone",
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "i.imgur.com",
      },
    ],
  },
  reactCompiler: true,
};

export default nextConfig;
