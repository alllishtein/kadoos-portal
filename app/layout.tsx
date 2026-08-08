import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Vazirmatn } from "next/font/google";

import { RegisterServiceWorker } from "@/components/pwa/register-sw";
import { DOCUMENT_TAB_TITLE, getWebsiteOrigin } from "@/lib/website/seo";

import "./globals.css";

const vazirmatn = Vazirmatn({
  subsets: ["arabic", "latin"],
  // Weights actually used: normal/medium/semibold/bold (no extrabold).
  weight: ["400", "500", "600", "700"],
  variable: "--font-vazirmatn",
  display: "swap",
  preload: true,
  adjustFontFallback: true,
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  // Mono annotations use default/medium weight only.
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
  preload: true,
  adjustFontFallback: true,
});

export const metadata: Metadata = {
  metadataBase: new URL(getWebsiteOrigin()),
  // Fixed tab title site-wide. Template has no `%s` so child segment titles
  // cannot change the document title (Next resolves template.replace('%s', …)).
  title: {
    default: DOCUMENT_TAB_TITLE,
    template: DOCUMENT_TAB_TITLE,
  },
  description:
    "وب‌سایت رسمی و پرتال گروه مهندسین کادوس — خدمات مهندسی، پروژه‌ها، فرصت‌های همکاری و سامانه داخلی.",
  openGraph: {
    type: "website",
    locale: "fa_IR",
    siteName: "گروه مهندسین کادوس",
  },
  twitter: {
    card: "summary",
  },
  robots: {
    index: true,
    follow: true,
  },
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icons/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/icons/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: "/icons/apple-touch-icon.png",
    shortcut: "/favicon.ico",
  },
};

export const viewport: Viewport = {
  themeColor: "#0F2C40",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fa"
      dir="rtl"
      className={`${vazirmatn.variable} ${jetbrainsMono.variable} h-full`}
    >
      <body className="min-h-full font-sans antialiased">
        {children}
        <RegisterServiceWorker />
      </body>
    </html>
  );
}
