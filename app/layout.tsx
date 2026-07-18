import type { Metadata } from "next";
import { JetBrains_Mono, Vazirmatn } from "next/font/google";

import "./globals.css";

const vazirmatn = Vazirmatn({
  subsets: ["arabic", "latin"],
  // Weights actually used: normal/medium/semibold/bold (no extrabold).
  weight: ["400", "500", "600", "700"],
  variable: "--font-vazirmatn",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  // Mono annotations use default/medium weight only.
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "گروه مهندسی کادوس",
    template: "%s | کادوس",
  },
  description:
    "وب‌سایت رسمی و پرتال گروه مهندسی کادوس — خدمات مهندسی، پروژه‌ها، فرصت‌های همکاری و سامانه داخلی.",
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
