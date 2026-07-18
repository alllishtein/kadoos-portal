import { WebsiteShell } from "@/components/website/website-shell";

export default function MarketingLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <WebsiteShell>{children}</WebsiteShell>;
}
