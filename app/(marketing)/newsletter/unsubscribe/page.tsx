import type { Metadata } from "next";

import { NewsletterUnsubscribeForm } from "@/components/website/newsletter-unsubscribe-form";
import { buildWebsiteMetadata } from "@/lib/website/seo";

export const metadata: Metadata = buildWebsiteMetadata({
  title: "لغو عضویت خبرنامه",
  path: "/newsletter/unsubscribe",
  noIndex: true,
});

export default function NewsletterUnsubscribePage() {
  return <NewsletterUnsubscribeForm />;
}
