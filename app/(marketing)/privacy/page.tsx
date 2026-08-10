import { LegalPageView } from "@/components/website/legal/legal-page-view";
import { buildWebsiteMetadata } from "@/lib/website/seo";
import { privacyPageContent } from "@/lib/website/legal-content";

export const metadata = buildWebsiteMetadata({
  title: privacyPageContent.title,
  description: privacyPageContent.description,
  path: "/privacy",
});

export default function Page() {
  return <LegalPageView content={privacyPageContent} path="/privacy" />;
}
