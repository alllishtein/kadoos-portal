import { WebsiteShell } from "@/components/website/website-shell";

/**
 * Auth / cooperate public surfaces share marketing chrome.
 * Sheet framing is owned by login layout and cooperate layout respectively.
 */
export default function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <WebsiteShell>{children}</WebsiteShell>;
}
