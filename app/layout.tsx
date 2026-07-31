import type { Metadata } from "next";
import { JetBrains_Mono, Vazirmatn } from "next/font/google";

import { getWebsiteOrigin } from "@/lib/website/seo";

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
  title: {
    default: "گروه مهندسین کادوس",
    template: "%s | کادوس",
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
      <body className="min-h-full font-sans antialiased">{children}</body>
    </html>
  );
}
