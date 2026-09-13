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
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'i.imgur.com',
      }
    ],
  },
  experimental: {
    reactCompiler: true,
  },
};

export default nextConfig;
