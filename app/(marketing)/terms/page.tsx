import { LegalPageView } from "@/components/website/legal/legal-page-view";
import { buildWebsiteMetadata } from "@/lib/website/seo";
import { termsPageContent } from "@/lib/website/legal-content";

export const metadata = buildWebsiteMetadata({
  title: termsPageContent.title,
  description: termsPageContent.description,
  path: "/terms",
});

export default function Page() {
  return <LegalPageView content={termsPageContent} path="/terms" />;
}
