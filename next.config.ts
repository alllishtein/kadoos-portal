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
  serverExternalPackages: ["pdfkit", "nodemailer", "arabic-persian-reshaper"],
};

export default nextConfig;
