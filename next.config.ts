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
  // Smaller production Docker image (see Dockerfile).
  output: "standalone",
  // Ensure Prisma query engine is included in standalone output.
  outputFileTracingIncludes: {
    "/**": [
      "./node_modules/.prisma/**/*",
      "./node_modules/@prisma/client/**/*",
      "./node_modules/sharp/**/*",
      "./node_modules/@img/**/*",
      "./node_modules/@node-rs/argon2*/**/*",
    ],
  },
  turbopack: {
    root: appRoot,
  },

  /**
   * Allow other devices on the LAN to load Next.js dev assets (/_next/*).
   * Without this, `next dev -H 0.0.0.0` serves HTML but blocks JS/HMR for
   * remote Origins — login then falls back to a plain GET and OTP never runs.
   *
   * Put the Wi‑Fi IP of the machine running `next dev` here (see Network URL
   * / terminal warning). Hotspot IPs change often — update and restart.
   */
  allowedDevOrigins: [
    "localhost",
    // Personal Hotspot / current LAN IP of this Mac (next dev host)
    "172.20.10.2",
    "172.20.10.3",
    "192.168.10.73",
    "192.168.10.71",
    "192.168.10.75",
    "192.168.10.64",
    "192.168.1.19",
    "192.168.43.165",
  ],
  
  // Keep heavy/native Node packages out of the Turbopack/Webpack server graph.
  // @prisma/client is already on Next's default external list.
  serverExternalPackages: [
    "pdfkit",
    "nodemailer",
    "arabic-persian-reshaper",
    "@aws-sdk/client-s3",
    "@aws-sdk/s3-request-presigner",
    "sharp",
    "@node-rs/argon2",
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
          // اضافه کردن CORS headers برای API
          {
            key: "Access-Control-Allow-Origin",
            value: "*",
          },
        ],
      },
      {
        source: "/api/:path*",
        headers: [
          {
            key: "Access-Control-Allow-Origin",
            value: "*",
          },
          {
            key: "Access-Control-Allow-Methods",
            value: "GET,POST,PUT,DELETE,OPTIONS",
          },
          {
            key: "Access-Control-Allow-Headers",
            value: "Content-Type, Authorization, X-Requested-With",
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
  
  // اضافه کردن experimental برای Server Actions
  experimental: {
    // Media uploads go through Server Actions (website media 15MB, project /
    // visit media 100MB). Defaults (1MB action body, 10MB proxy body) reject them.
    proxyClientMaxBodySize: "110mb",
    serverActions: {
      bodySizeLimit: "110mb",
      allowedOrigins: [
        "localhost:3000",
        "172.20.10.2:3000",
        "172.20.10.3:3000",
        "192.168.10.73:3000",
        "192.168.10.71:3000",
        "192.168.10.75:3000",
        "192.168.10.64:3000",
        "192.168.1.19:3000",
        "192.168.43.165:3000",
      ],
    },
  },
};

export default nextConfig;