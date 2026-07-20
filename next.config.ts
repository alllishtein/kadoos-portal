import type { NextConfig } from "next";
import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Absolute app root for Turbopack.
 * Without this, Next.js walks up to the nearest package-lock.json — which can
 * be a parent folder — expanding filesystem watching and module resolution.
 */
const appRoot = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  turbopack: {
    root: appRoot,
  },
  // Keep heavy/native Node packages out of the Turbopack/Webpack server graph.
  // @prisma/client is already on Next's default external list.
  serverExternalPackages: [
    "pdfkit",
    "nodemailer",
    "arabic-persian-reshaper",
    "@aws-sdk/client-s3",
    "@aws-sdk/s3-request-presigner",
  ],
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 60 * 60 * 24,
  },
  // Sprint 15 — Core Web Vitals oriented caching for static assets
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "X-DNS-Prefetch-Control",
            value: "on",
          },
        ],
      },
      {
        source: "/api/website/media/:path*",
        headers: [
          {
            key: "Cache-Control",
            value:
              "public, max-age=604800, stale-while-revalidate=2592000, immutable",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
